import mongoose from 'mongoose';

export const CONNECT_ROOM_TYPES = Object.freeze([
  'one_to_one',
  'audio_only',
  'panchayat_appointment',
  'group_meeting',
  'community_meeting',
]);

export const CONNECT_ROOM_STATUSES = Object.freeze([
  'scheduled',
  'waiting',
  'active',
  'ended',
  'rejected',
  'cancelled',
]);

const connectRoomSchema = new mongoose.Schema(
  {
    roomCode: { type: String, trim: true, required: true, unique: true, index: true },
    type: { type: String, enum: CONNECT_ROOM_TYPES, default: 'one_to_one', index: true },
    title: { type: String, trim: true, required: true, maxlength: 160 },
    purposeNote: { type: String, trim: true, maxlength: 500, default: '' },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    participantIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
    status: {
      type: String,
      enum: CONNECT_ROOM_STATUSES,
      default: 'waiting',
      index: true,
    },
    scheduledAt: { type: Date, default: null },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    // Recording is strictly disabled by default for citizen privacy & consent.
    recordingEnabled: { type: Boolean, default: false, immutable: true },
    // Honest mesh WebRTC limit documented in WEBRTC_DEPLOYMENT_REQUIREMENTS.md.
    maxParticipants: { type: Number, min: 2, max: 6, default: 2 },
  },
  { timestamps: true, collection: 'connect_rooms' }
);

const connectBlockSchema = new mongoose.Schema(
  {
    blockerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    blockedId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reason: { type: String, trim: true, maxlength: 240, default: '' },
  },
  { timestamps: true, collection: 'connect_blocks' }
);

connectBlockSchema.index({ blockerId: 1, blockedId: 1 }, { unique: true });

const connectReportSchema = new mongoose.Schema(
  {
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reportedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'ConnectRoom', default: null },
    reason: {
      type: String,
      enum: ['harassment', 'impersonation', 'inappropriate', 'spam', 'privacy_violation', 'other'],
      required: true,
    },
    details: { type: String, trim: true, maxlength: 600, default: '' },
    status: {
      type: String,
      enum: ['open', 'reviewed', 'action_taken', 'dismissed'],
      default: 'open',
      index: true,
    },
  },
  { timestamps: true, collection: 'connect_reports' }
);

export const ConnectRoom =
  mongoose.models.ConnectRoom || mongoose.model('ConnectRoom', connectRoomSchema);
export const ConnectBlock =
  mongoose.models.ConnectBlock || mongoose.model('ConnectBlock', connectBlockSchema);
export const ConnectReport =
  mongoose.models.ConnectReport || mongoose.model('ConnectReport', connectReportSchema);
