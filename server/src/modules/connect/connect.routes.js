import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { rateLimit } from 'express-rate-limit';
import {
  ConnectBlock,
  ConnectReport,
  ConnectRoom,
  User,
  CONNECT_ROOM_TYPES,
} from '../../models/index.js';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { recordAuditLog } from '../../middleware/audit.js';

const router = Router();

const connectLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { code: 'RATE_LIMITED', message: 'Too many Connect requests. Please wait.' },
  },
});

const createRoomSchema = z
  .object({
    type: z.enum(CONNECT_ROOM_TYPES).default('one_to_one'),
    title: z.string().trim().min(2).max(160),
    purposeNote: z.string().trim().max(500).default(''),
    participantEmails: z.array(z.string().trim().email()).max(5).optional(),
    participantIds: z
      .array(
        z
          .string()
          .trim()
          .regex(/^[a-f\d]{24}$/i)
      )
      .max(5)
      .optional(),
    scheduledAt: z.string().datetime().nullable().optional(),
    maxParticipants: z.coerce.number().int().min(2).max(6).default(2),
  })
  .strict();

const blockSchema = z
  .object({
    blockedUserId: z
      .string()
      .trim()
      .regex(/^[a-f\d]{24}$/i),
    reason: z.string().trim().max(240).default(''),
  })
  .strict();

const reportSchema = z
  .object({
    reportedUserId: z
      .string()
      .trim()
      .regex(/^[a-f\d]{24}$/i),
    roomId: z
      .string()
      .trim()
      .regex(/^[a-f\d]{24}$/i)
      .nullable()
      .optional(),
    reason: z.enum([
      'harassment',
      'impersonation',
      'inappropriate',
      'spam',
      'privacy_violation',
      'other',
    ]),
    details: z.string().trim().max(600).default(''),
  })
  .strict();

function getIceServersConfig() {
  const turnUrl = process.env.TURN_SERVER_URL?.trim() || '';
  const turnUsername = process.env.TURN_SERVER_USERNAME?.trim() || '';
  const turnCredential = process.env.TURN_SERVER_CREDENTIAL?.trim() || '';
  const turnConfigured = Boolean(turnUrl && turnUsername && turnCredential);

  const iceServers = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];
  if (turnConfigured) {
    iceServers.push({ urls: turnUrl, username: turnUsername, credential: turnCredential });
  }

  return {
    iceServers,
    turnConfigured,
    recordingEnabled: false,
    maxMeshParticipants: 6,
    note: turnConfigured
      ? 'STUN + TURN relay configured for cross-network WebRTC calls.'
      : 'Free public STUN servers configured. Same-LAN / permissive-NAT calls work directly; strict corporate or symmetric-NAT cross-network calls require an external TURN relay (documented in WEBRTC_DEPLOYMENT_REQUIREMENTS.md).',
  };
}

function serializeRoom(room, userMap = new Map()) {
  return {
    id: String(room._id),
    roomCode: room.roomCode,
    type: room.type,
    title: room.title,
    purposeNote: room.purposeNote,
    status: room.status,
    createdBy: String(room.createdBy),
    participants: (room.participantIds || []).map((pid) => ({
      id: String(pid),
      fullName: userMap.get(String(pid)) || 'Member',
    })),
    scheduledAt: room.scheduledAt || null,
    startedAt: room.startedAt || null,
    endedAt: room.endedAt || null,
    recordingEnabled: false,
    maxParticipants: room.maxParticipants,
    createdAt: room.createdAt,
  };
}

// --- Public STUN/TURN & Infrastructure Honesty Config ---
router.get('/config', (_req, res) => {
  res.json({ success: true, data: getIceServersConfig() });
});

// --- List User's Rooms & Appointments ---
router.get('/rooms', authenticate, async (req, res, next) => {
  try {
    const isAdmin = ['super_admin', 'panchayat_admin'].includes(req.user.role.key);
    const filter = isAdmin
      ? {}
      : { $or: [{ createdBy: req.user.id }, { participantIds: req.user.id }] };

    const rooms = await ConnectRoom.find(filter).sort({ createdAt: -1 }).limit(50).lean();
    const ids = new Set();
    for (const r of rooms) {
      ids.add(String(r.createdBy));
      for (const p of r.participantIds || []) ids.add(String(p));
    }
    const users = await User.find({ _id: { $in: [...ids] } })
      .select('fullName')
      .lean();
    const userMap = new Map(users.map((u) => [String(u._id), u.fullName || 'Member']));

    res.json({
      success: true,
      data: { items: rooms.map((r) => serializeRoom(r, userMap)) },
    });
  } catch (err) {
    next(err);
  }
});

// --- Create Call Room / Appointment / Authorized Group Meeting ---
router.post(
  '/rooms',
  authenticate,
  connectLimiter,
  validate({ body: createRoomSchema }),
  async (req, res, next) => {
    try {
      const b = req.validated.body;
      const memberIdSet = new Set([String(req.user.id)]);

      if (b.participantIds?.length) {
        const found = await User.find({ _id: { $in: b.participantIds }, status: 'active' })
          .select('_id')
          .lean();
        for (const u of found) memberIdSet.add(String(u._id));
      }
      if (b.participantEmails?.length) {
        const lowered = b.participantEmails.map((e) => e.toLowerCase());
        const found = await User.find({ email: { $in: lowered }, status: 'active' })
          .select('_id')
          .lean();
        for (const u of found) memberIdSet.add(String(u._id));
      }

      const participantIds = [...memberIdSet].slice(0, b.maxParticipants);

      // Block enforcement
      for (const pid of participantIds) {
        if (pid === String(req.user.id)) continue;
        const blocked = await ConnectBlock.exists({
          $or: [
            { blockerId: req.user.id, blockedId: pid },
            { blockerId: pid, blockedId: req.user.id },
          ],
        });
        if (blocked) {
          throw new ApiError(
            403,
            'BLOCKED_PARTICIPANT',
            'Cannot create a call room involving a blocked account.'
          );
        }
      }

      const roomCode = `SLG-C-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const room = await ConnectRoom.create({
        roomCode,
        type: b.type,
        title: b.title,
        purposeNote: b.purposeNote,
        createdBy: req.user.id,
        participantIds,
        status: b.scheduledAt ? 'scheduled' : 'waiting',
        scheduledAt: b.scheduledAt ? new Date(b.scheduledAt) : null,
        recordingEnabled: false, // Locked false!
        maxParticipants: b.maxParticipants,
      });

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'connect.room_created',
        resourceType: 'connect_room',
        resourceId: String(room._id),
        afterDiff: { type: room.type, status: room.status, recordingEnabled: false },
      });

      res.status(201).json({ success: true, data: serializeRoom(room.toObject()) });
    } catch (err) {
      next(err);
    }
  }
);

// --- End / Cancel Room ---
router.post('/rooms/:roomCode/end', authenticate, connectLimiter, async (req, res, next) => {
  try {
    const room = await ConnectRoom.findOne({ roomCode: req.params.roomCode });
    if (!room) throw new ApiError(404, 'ROOM_NOT_FOUND', 'Call room not found.');
    const isMember =
      String(room.createdBy) === String(req.user.id) ||
      room.participantIds.map(String).includes(String(req.user.id)) ||
      ['super_admin', 'panchayat_admin'].includes(req.user.role.key);
    if (!isMember) throw new ApiError(403, 'FORBIDDEN', 'Not a member of this call room.');

    room.status = 'ended';
    room.endedAt = new Date();
    await room.save();
    res.json({ success: true, data: serializeRoom(room.toObject()) });
  } catch (err) {
    next(err);
  }
});

// --- Block / Unblock User ---
router.get('/blocks', authenticate, async (req, res, next) => {
  try {
    const blocks = await ConnectBlock.find({ blockerId: req.user.id }).lean();
    res.json({
      success: true,
      data: {
        items: blocks.map((b) => ({
          id: String(b._id),
          blockedId: String(b.blockedId),
          reason: b.reason,
          createdAt: b.createdAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/blocks',
  authenticate,
  connectLimiter,
  validate({ body: blockSchema }),
  async (req, res, next) => {
    try {
      const { blockedUserId, reason } = req.validated.body;
      if (blockedUserId === String(req.user.id)) {
        throw new ApiError(400, 'CANNOT_BLOCK_SELF', 'You cannot block your own account.');
      }
      const doc = await ConnectBlock.findOneAndUpdate(
        { blockerId: req.user.id, blockedId: blockedUserId },
        { $set: { reason } },
        { upsert: true, returnDocument: 'after' }
      );
      res.status(201).json({
        success: true,
        data: { blocked: true, blockedUserId: String(doc.blockedId) },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/blocks/:blockedUserId', authenticate, async (req, res, next) => {
  try {
    await ConnectBlock.deleteOne({
      blockerId: req.user.id,
      blockedId: req.params.blockedUserId,
    });
    res.json({ success: true, data: { unblocked: true } });
  } catch (err) {
    next(err);
  }
});

// --- Report Abuse ---
router.post(
  '/reports',
  authenticate,
  connectLimiter,
  validate({ body: reportSchema }),
  async (req, res, next) => {
    try {
      const b = req.validated.body;
      const report = await ConnectReport.create({
        reporterId: req.user.id,
        reportedUserId: b.reportedUserId,
        roomId: b.roomId || null,
        reason: b.reason,
        details: b.details,
        status: 'open',
      });
      res
        .status(201)
        .json({ success: true, data: { reported: true, reportId: String(report._id) } });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
