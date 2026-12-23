import { Server } from 'socket.io';
import { ConnectBlock, ConnectRoom, User } from '../../models/index.js';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { verifyAccessToken } from '../../utils/jwt.js';

const MAX_EVENTS_PER_10S = 80;

function extractToken(socket) {
  const authToken = socket.handshake.auth?.token;
  if (typeof authToken === 'string' && authToken.trim()) return authToken.trim();
  const header = socket.handshake.headers?.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) return header.slice(7).trim();
  return '';
}

async function isBlockedBetween(userA, userB) {
  if (!userA || !userB || String(userA) === String(userB)) return false;
  const hit = await ConnectBlock.exists({
    $or: [
      { blockerId: userA, blockedId: userB },
      { blockerId: userB, blockedId: userA },
    ],
  });
  return Boolean(hit);
}

/**
 * Attach authenticated Socket.IO WebRTC signaling server to the existing HTTP server.
 * - Strictly requires valid JWT access token on handshake.
 * - Authorizes room membership against MongoDB ConnectRoom.
 * - Checks mutual ConnectBlock rules before relaying calls.
 * - Never activates camera/mic or recording on the server.
 */
export function attachConnectSocket(httpServer) {
  const io = new Server(httpServer, {
    path: '/socket.io',
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (env.allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    },
    maxHttpBufferSize: 128 * 1024, // Protect against oversized SDP payloads
  });

  // Handshake JWT authentication
  io.use(async (socket, next) => {
    try {
      const token = extractToken(socket);
      if (!token) return next(new Error('AUTH_REQUIRED'));
      const payload = verifyAccessToken(token);
      if (!payload?.sub) return next(new Error('INVALID_TOKEN'));
      const user = await User.findById(payload.sub)
        .select('fullName status roleId')
        .populate('roleId', 'key')
        .lean();
      if (!user || user.status !== 'active') return next(new Error('ACCOUNT_INACTIVE'));
      socket.data.user = {
        id: String(user._id),
        fullName: user.fullName || 'Community Member',
        roleKey: user.roleId?.key || 'citizen',
      };
      return next();
    } catch {
      return next(new Error('AUTH_INVALID'));
    }
  });

  io.on('connection', (socket) => {
    const me = socket.data.user;
    socket.join(`user:${me.id}`);

    let windowStart = Date.now();
    let windowCount = 0;
    const allowEvent = () => {
      const now = Date.now();
      if (now - windowStart > 10000) {
        windowStart = now;
        windowCount = 0;
      }
      windowCount += 1;
      return windowCount <= MAX_EVENTS_PER_10S;
    };

    const loadAuthorizedRoom = async (roomCode) => {
      if (typeof roomCode !== 'string' || !roomCode.trim() || roomCode.length > 48) {
        return null;
      }
      const room = await ConnectRoom.findOne({ roomCode: roomCode.trim() }).lean();
      if (!room) return null;
      const isMember =
        String(room.createdBy) === me.id ||
        room.participantIds.map(String).includes(me.id) ||
        ['super_admin', 'panchayat_admin'].includes(me.roleKey);
      return isMember ? room : null;
    };

    socket.on('room:join', async ({ roomCode } = {}, ack) => {
      if (!allowEvent()) return ack?.({ ok: false, error: 'RATE_LIMITED' });
      try {
        const room = await loadAuthorizedRoom(roomCode);
        if (!room) return ack?.({ ok: false, error: 'ROOM_FORBIDDEN' });
        if (['ended', 'cancelled', 'rejected'].includes(room.status)) {
          return ack?.({ ok: false, error: 'ROOM_CLOSED' });
        }
        // Check blocks against existing participants in the room
        for (const pid of room.participantIds) {
          if (await isBlockedBetween(me.id, pid)) {
            return ack?.({ ok: false, error: 'BLOCKED_INTERACTION' });
          }
        }
        socket.join(`room:${room.roomCode}`);
        socket.to(`room:${room.roomCode}`).emit('room:peer-joined', {
          roomCode: room.roomCode,
          peerId: me.id,
          peerName: me.fullName,
          socketId: socket.id,
        });
        return ack?.({
          ok: true,
          roomCode: room.roomCode,
          type: room.type,
          recordingEnabled: false,
        });
      } catch (err) {
        logger.warn({ errName: err.name }, 'connect room:join error');
        return ack?.({ ok: false, error: 'JOIN_FAILED' });
      }
    });

    socket.on('call:invite', async ({ roomCode, targetUserId, callKind = 'video' } = {}, ack) => {
      if (!allowEvent()) return ack?.({ ok: false, error: 'RATE_LIMITED' });
      try {
        const room = await loadAuthorizedRoom(roomCode);
        if (!room) return ack?.({ ok: false, error: 'ROOM_FORBIDDEN' });
        if (targetUserId && (await isBlockedBetween(me.id, targetUserId))) {
          return ack?.({ ok: false, error: 'BLOCKED_INTERACTION' });
        }
        const payload = {
          roomCode: room.roomCode,
          title: room.title,
          callKind: callKind === 'audio' ? 'audio' : 'video',
          fromUser: { id: me.id, fullName: me.fullName },
          at: new Date().toISOString(),
        };
        if (targetUserId && /^[a-f\d]{24}$/i.test(String(targetUserId))) {
          io.to(`user:${targetUserId}`).emit('call:incoming', payload);
        } else {
          for (const pid of room.participantIds) {
            if (String(pid) !== me.id) {
              io.to(`user:${String(pid)}`).emit('call:incoming', payload);
            }
          }
        }
        return ack?.({ ok: true });
      } catch {
        return ack?.({ ok: false, error: 'INVITE_FAILED' });
      }
    });

    socket.on('call:accept', async ({ roomCode } = {}) => {
      if (!allowEvent()) return;
      const room = await loadAuthorizedRoom(roomCode);
      if (!room) return;
      await ConnectRoom.updateOne(
        { _id: room._id, status: { $in: ['waiting', 'scheduled'] } },
        { $set: { status: 'active', startedAt: new Date() } }
      );
      socket.to(`room:${room.roomCode}`).emit('call:accepted', {
        roomCode: room.roomCode,
        byUser: { id: me.id, fullName: me.fullName },
      });
    });

    socket.on('call:reject', async ({ roomCode } = {}) => {
      if (!allowEvent()) return;
      const room = await loadAuthorizedRoom(roomCode);
      if (!room) return;
      await ConnectRoom.updateOne(
        { _id: room._id, status: { $in: ['waiting', 'scheduled'] } },
        { $set: { status: 'rejected', endedAt: new Date() } }
      );
      io.to(`room:${room.roomCode}`).emit('call:rejected', {
        roomCode: room.roomCode,
        byUser: { id: me.id, fullName: me.fullName },
      });
    });

    socket.on('webrtc:offer', async ({ roomCode, sdp } = {}) => {
      if (!allowEvent() || !sdp) return;
      const room = await loadAuthorizedRoom(roomCode);
      if (!room) return;
      socket.to(`room:${room.roomCode}`).emit('webrtc:offer', {
        roomCode: room.roomCode,
        fromPeerId: me.id,
        fromName: me.fullName,
        sdp,
      });
    });

    socket.on('webrtc:answer', async ({ roomCode, sdp } = {}) => {
      if (!allowEvent() || !sdp) return;
      const room = await loadAuthorizedRoom(roomCode);
      if (!room) return;
      socket.to(`room:${room.roomCode}`).emit('webrtc:answer', {
        roomCode: room.roomCode,
        fromPeerId: me.id,
        sdp,
      });
    });

    socket.on('webrtc:ice-candidate', async ({ roomCode, candidate } = {}) => {
      if (!allowEvent() || !candidate) return;
      const room = await loadAuthorizedRoom(roomCode);
      if (!room) return;
      socket.to(`room:${room.roomCode}`).emit('webrtc:ice-candidate', {
        roomCode: room.roomCode,
        fromPeerId: me.id,
        candidate,
      });
    });

    socket.on('call:screen-share', async ({ roomCode, active } = {}) => {
      if (!allowEvent()) return;
      const room = await loadAuthorizedRoom(roomCode);
      if (!room) return;
      socket.to(`room:${room.roomCode}`).emit('call:screen-share', {
        roomCode: room.roomCode,
        fromPeerId: me.id,
        active: Boolean(active),
      });
    });

    socket.on('call:end', async ({ roomCode } = {}) => {
      if (!allowEvent()) return;
      const room = await loadAuthorizedRoom(roomCode);
      if (!room) return;
      await ConnectRoom.updateOne(
        { _id: room._id },
        { $set: { status: 'ended', endedAt: new Date() } }
      );
      io.to(`room:${room.roomCode}`).emit('call:ended', {
        roomCode: room.roomCode,
        byUser: { id: me.id, fullName: me.fullName },
      });
      socket.leave(`room:${room.roomCode}`);
    });

    socket.on('disconnect', () => {
      // Notify rooms this peer belonged to
      socket.broadcast.emit('peer:disconnected', { peerId: me.id });
    });
  });

  logger.info({ path: '/socket.io' }, 'Salugu Connect Socket.IO signaling attached');
  return io;
}
