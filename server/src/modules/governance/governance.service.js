import crypto from 'node:crypto';
import { ApiError } from '../../utils/ApiError.js';
import { generateLookupToken, generateTrackingCode, hashValue } from '../../utils/trackingCode.js';
import {
  CommunityProposal,
  GramSabhaMeeting,
  Panchayat,
  Resolution,
  Ward,
} from '../../models/index.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { GOVERNANCE_DIRECTORY, GPDP_PRIORITIES, SOCIAL_AUDIT_STEPS } from './governance.data.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeMeeting(doc, { includeHistory = false } = {}) {
  return {
    id: String(doc._id),
    meetingNumber: doc.meetingNumber,
    title: doc.title,
    meetingType: doc.meetingType,
    financialYear: doc.financialYear,
    scheduledDate: doc.scheduledDate,
    timeLabel: doc.timeLabel || '',
    venue: doc.venue,
    agendaItems: doc.agendaItems || [],
    minutesSummary: doc.minutesSummary || { en: '', te: '' },
    publicDocuments: doc.publicDocuments || [],
    status: doc.status,
    editorialStatus: doc.editorialStatus,
    version: doc.version || 1,
    verification: {
      status: doc.verification?.status || 'pending_verification',
      reviewNotes: doc.verification?.reviewNotes || '',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
    },
    ...(includeHistory ? { versionHistory: doc.versionHistory || [] } : {}),
    updatedAt: doc.updatedAt,
  };
}

function serializeResolution(doc) {
  return {
    id: String(doc._id),
    meetingId: doc.meetingId ? String(doc.meetingId) : null,
    wardId: doc.wardId ? String(doc.wardId) : null,
    resolutionNumber: doc.resolutionNumber,
    financialYear: doc.financialYear,
    category: doc.category,
    title: doc.title,
    summary: doc.summary,
    implementationStatus: doc.implementationStatus,
    actionTakenNote: doc.actionTakenNote || { en: '', te: '' },
    documentUrl: doc.documentUrl || '',
    isOfficialDecision: Boolean(doc.isOfficialDecision),
    editorialStatus: doc.editorialStatus,
    verification: {
      status: doc.verification?.status || 'pending_verification',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
    },
    updatedAt: doc.updatedAt,
  };
}

function serializePublicProposal(doc) {
  // Strictly strip submitter identity, email, phone, and internal moderation fields.
  return {
    id: String(doc._id),
    trackingCode: doc.trackingCode,
    wardId: doc.wardId ? String(doc.wardId) : null,
    category: doc.category,
    proposalType: doc.proposalType,
    title: doc.title,
    description: doc.description,
    isBindingGramSabhaDecision: false,
    status: doc.status,
    moderationStatus: doc.moderationStatus,
    staffResponse: doc.staffResponse?.text
      ? { text: doc.staffResponse.text, respondedAt: doc.staffResponse.respondedAt }
      : null,
    createdAt: doc.createdAt,
  };
}

async function getSaluguPanchayat() {
  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp) {
    throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record is missing.');
  }
  return gp;
}

export async function listPublicMeetings(query) {
  const filter = { editorialStatus: 'published' };
  if (query.meetingType) filter.meetingType = query.meetingType;
  if (query.status) filter.status = query.status;
  if (query.financialYear) filter.financialYear = query.financialYear;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [
      { 'title.en': rx },
      { 'title.te': rx },
      { meetingNumber: rx },
      { 'venue.en': rx },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    GramSabhaMeeting.find(filter).sort({ scheduledDate: -1 }).skip(skip).limit(query.limit).lean(),
    GramSabhaMeeting.countDocuments(filter),
  ]);

  return {
    items: items.map((d) => serializeMeeting(d)),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
    },
  };
}

export async function listManageMeetings(query) {
  const filter = {};
  if (query.meetingType) filter.meetingType = query.meetingType;
  if (query.status) filter.status = query.status;
  if (query.financialYear) filter.financialYear = query.financialYear;

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    GramSabhaMeeting.find(filter).sort({ scheduledDate: -1 }).skip(skip).limit(query.limit).lean(),
    GramSabhaMeeting.countDocuments(filter),
  ]);

  return {
    items: items.map((d) => serializeMeeting(d, { includeHistory: true })),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
    },
  };
}

export async function getPublicMeetingById(id) {
  const doc = await GramSabhaMeeting.findOne({ _id: id, editorialStatus: 'published' }).lean();
  if (!doc) {
    throw new ApiError(404, 'MEETING_NOT_FOUND', 'Published Gram Sabha meeting not found.');
  }
  const resolutions = await Resolution.find({ meetingId: doc._id, editorialStatus: 'published' })
    .sort({ createdAt: 1 })
    .lean();
  return {
    ...serializeMeeting(doc),
    resolutions: resolutions.map(serializeResolution),
  };
}

export async function listPublicResolutions(query) {
  const filter = { editorialStatus: 'published' };
  if (query.category) filter.category = query.category;
  if (query.implementationStatus) filter.implementationStatus = query.implementationStatus;
  if (query.financialYear) filter.financialYear = query.financialYear;
  if (query.wardId) filter.wardId = query.wardId;
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ 'title.en': rx }, { 'title.te': rx }, { resolutionNumber: rx }];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    Resolution.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    Resolution.countDocuments(filter),
  ]);

  return {
    items: items.map(serializeResolution),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
    },
  };
}

export async function listApprovedProposals(query) {
  const filter = { moderationStatus: 'approved' };
  if (query.category) filter.category = query.category;
  if (query.wardId) filter.wardId = query.wardId;

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    CommunityProposal.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    CommunityProposal.countDocuments(filter),
  ]);

  return {
    items: items.map(serializePublicProposal),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
      isBindingGramSabhaDecision: false,
    },
  };
}

export async function submitProposal(payload, { user = null, req }) {
  const gp = await getSaluguPanchayat();
  if (payload.wardId) {
    const exists = await Ward.findById(payload.wardId).select('_id').lean();
    if (!exists) throw new ApiError(400, 'INVALID_WARD', 'Selected ward does not exist.');
  }

  let trackingCode = generateTrackingCode('PRP');
  for (let i = 0; i < 4; i += 1) {
    const clash = await CommunityProposal.findOne({ trackingCode }).select('_id').lean();
    if (!clash) break;
    trackingCode = generateTrackingCode('PRP');
  }

  const lookupToken = generateLookupToken(9);
  const lookupTokenHash = hashValue(lookupToken);

  const created = await CommunityProposal.create({
    trackingCode,
    lookupTokenHash,
    panchayatId: gp._id,
    wardId: payload.wardId || null,
    category: payload.category,
    proposalType: payload.proposalType,
    title: payload.title,
    description: payload.description,
    privacyAccepted: true,
    submittedBy: user ? user.id : null,
    isGuest: !user,
    isBindingGramSabhaDecision: false,
    status: 'submitted',
    moderationStatus: 'pending',
  });

  await recordAuditLog({
    req,
    actorId: user ? user.id : null,
    actorRole: user ? user.role.key : 'public_visitor',
    action: 'proposal.submitted',
    resourceType: 'community_proposal',
    resourceId: created._id,
    wardId: created.wardId,
    afterDiff: { trackingCode, category: created.category, isBindingGramSabhaDecision: false },
  });

  return {
    ...serializePublicProposal(created.toObject()),
    lookupToken, // Shown ONCE to submitter; stored solely as SHA-256 hash
    notice:
      'Save your tracking code and lookup PIN now. Your suggestion is informal and is NOT a legally binding Gram Sabha decision.',
  };
}

export async function trackProposalSecure({ trackingCode, lookupToken }) {
  const doc = await CommunityProposal.findOne({ trackingCode }).select('+lookupTokenHash').lean();
  if (!doc || !doc.lookupTokenHash) {
    throw new ApiError(
      404,
      'PROPOSAL_NOT_FOUND',
      'No matching suggestion found for that code and PIN.'
    );
  }
  const incomingHash = hashValue(lookupToken);
  const a = Buffer.from(doc.lookupTokenHash, 'hex');
  const b = Buffer.from(incomingHash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    throw new ApiError(
      404,
      'PROPOSAL_NOT_FOUND',
      'No matching suggestion found for that code and PIN.'
    );
  }
  return serializePublicProposal(doc);
}

export async function listMyProposals(userId) {
  const docs = await CommunityProposal.find({ submittedBy: userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  return docs.map(serializePublicProposal);
}

export async function reviewProposal(id, payload, { user, req }) {
  const doc = await CommunityProposal.findById(id);
  if (!doc) throw new ApiError(404, 'PROPOSAL_NOT_FOUND', 'Proposal not found.');

  doc.moderationStatus = payload.moderationStatus;
  if (payload.status) doc.status = payload.status;
  if (payload.responseText) {
    doc.staffResponse = {
      text: payload.responseText,
      respondedBy: user.id,
      respondedAt: new Date(),
    };
  }
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'proposal.reviewed',
    resourceType: 'community_proposal',
    resourceId: doc._id,
    wardId: doc.wardId,
    afterDiff: { moderationStatus: doc.moderationStatus, status: doc.status },
  });

  return serializePublicProposal(doc.toObject());
}

export async function createMeeting(payload, { user, req }) {
  const gp = await getSaluguPanchayat();
  const exists = await GramSabhaMeeting.findOne({
    panchayatId: gp._id,
    meetingNumber: payload.meetingNumber,
  })
    .select('_id')
    .lean();
  if (exists) {
    throw new ApiError(409, 'MEETING_NUMBER_EXISTS', 'Meeting number already exists.');
  }

  const { changeSummary, ...fields } = payload;
  const created = await GramSabhaMeeting.create({
    ...fields,
    scheduledDate: new Date(payload.scheduledDate),
    panchayatId: gp._id,
    editorialStatus: 'draft',
    createdBy: user.id,
    version: 1,
    versionHistory: [
      {
        version: 1,
        summary: changeSummary || 'Draft Gram Sabha meeting notice created.',
        editorialStatus: 'draft',
        updatedBy: user.id,
        updatedAt: new Date(),
      },
    ],
    verification: { status: 'pending_verification' },
  });

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'gram_sabha.created',
    resourceType: 'gram_sabha_meeting',
    resourceId: created._id,
    afterDiff: { meetingNumber: created.meetingNumber, editorialStatus: 'draft' },
  });

  return serializeMeeting(created.toObject(), { includeHistory: true });
}

export async function updateMeeting(id, payload, { user, req }) {
  const doc = await GramSabhaMeeting.findById(id);
  if (!doc) throw new ApiError(404, 'MEETING_NOT_FOUND', 'Meeting not found.');

  const { changeSummary, scheduledDate, ...fields } = payload;
  Object.assign(doc, fields);
  if (scheduledDate) doc.scheduledDate = new Date(scheduledDate);
  doc.version = (doc.version || 1) + 1;
  doc.versionHistory.push({
    version: doc.version,
    summary: changeSummary || 'Meeting record updated.',
    editorialStatus: doc.editorialStatus,
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'gram_sabha.updated',
    resourceType: 'gram_sabha_meeting',
    resourceId: doc._id,
    afterDiff: { meetingNumber: doc.meetingNumber, version: doc.version },
  });

  return serializeMeeting(doc.toObject(), { includeHistory: true });
}

export async function publishMeeting(id, { user, req }) {
  const doc = await GramSabhaMeeting.findById(id);
  if (!doc) throw new ApiError(404, 'MEETING_NOT_FOUND', 'Meeting not found.');

  doc.editorialStatus = 'published';
  doc.approvedBy = user.id;
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: 'Published public Gram Sabha notice / approved summary.',
    editorialStatus: 'published',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'gram_sabha.published',
    resourceType: 'gram_sabha_meeting',
    resourceId: doc._id,
    afterDiff: { meetingNumber: doc.meetingNumber, editorialStatus: 'published' },
  });

  return serializeMeeting(doc.toObject(), { includeHistory: true });
}

export async function createResolution(payload, { user, req }) {
  const gp = await getSaluguPanchayat();
  const exists = await Resolution.findOne({
    panchayatId: gp._id,
    resolutionNumber: payload.resolutionNumber,
  })
    .select('_id')
    .lean();
  if (exists) {
    throw new ApiError(409, 'RESOLUTION_NUMBER_EXISTS', 'Resolution number already exists.');
  }

  const created = await Resolution.create({
    ...payload,
    panchayatId: gp._id,
    meetingId: payload.meetingId || null,
    wardId: payload.wardId || null,
    isOfficialDecision: false, // Only becomes true after independent official verification
    createdBy: user.id,
    verification: { status: 'pending_verification' },
  });

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'resolution.created',
    resourceType: 'resolution',
    resourceId: created._id,
    afterDiff: {
      resolutionNumber: created.resolutionNumber,
      editorialStatus: created.editorialStatus,
    },
  });

  return serializeResolution(created.toObject());
}

export async function updateResolution(id, payload, { user, req }) {
  const doc = await Resolution.findById(id);
  if (!doc) throw new ApiError(404, 'RESOLUTION_NOT_FOUND', 'Resolution not found.');

  Object.assign(doc, payload);
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'resolution.updated',
    resourceType: 'resolution',
    resourceId: doc._id,
    afterDiff: payload,
  });

  return serializeResolution(doc.toObject());
}

export function getGovernanceDirectory() {
  return GOVERNANCE_DIRECTORY;
}

export function getGpdpPriorities() {
  return GPDP_PRIORITIES;
}

export function getSocialAuditGuide() {
  return SOCIAL_AUDIT_STEPS;
}
