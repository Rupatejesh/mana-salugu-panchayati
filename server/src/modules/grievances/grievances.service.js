import { Grievance, GrievanceHistory, Panchayat, User, Ward } from '../../models/index.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { ApiError } from '../../utils/ApiError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';
import {
  generateLookupToken,
  generateTrackingCode,
  hashValue,
  verifyHashedToken,
} from '../../utils/trackingCode.js';

const ALLOWED_TRANSITIONS = {
  submitted: ['under_review', 'assigned', 'escalated'],
  under_review: ['assigned', 'in_progress', 'resolved', 'escalated'],
  assigned: ['in_progress', 'resolved', 'escalated'],
  in_progress: ['resolved', 'escalated'],
  resolved: ['citizen_feedback', 'closed', 'reopened'],
  citizen_feedback: ['closed', 'reopened'],
  reopened: ['under_review', 'assigned', 'in_progress', 'escalated'],
  escalated: ['under_review', 'assigned', 'in_progress', 'resolved'],
  closed: ['reopened'],
};

function serializePublicGrievance(doc, history = []) {
  const safeHistory = history
    .filter((h) => !h.isInternal)
    .map((h) => ({
      id: String(h._id),
      action: h.action,
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      note: h.note,
      createdAt: h.createdAt,
    }));

  return {
    id: String(doc._id),
    trackingCode: doc.trackingCode,
    wardId: String(doc.wardId?._id || doc.wardId),
    wardName: doc.wardId?.name || null,
    wardNumber: doc.wardId?.wardNumber ?? null,
    category: doc.category,
    title: doc.title,
    description: doc.description,
    status: doc.status,
    priority: doc.priority,
    department: doc.department || '',
    slaDueDate: doc.slaDueDate || null,
    resolutionSummary: doc.resolutionSummary || '',
    satisfactionRating: doc.satisfactionRating ?? null,
    isOfficialGovtLinked: false,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    history: safeHistory,
  };
}

function serializeStaffGrievance(doc, history = []) {
  return {
    ...serializePublicGrievance(doc, []),
    isGuest: doc.isGuest,
    assignedTo: doc.assignedTo ? String(doc.assignedTo?._id || doc.assignedTo) : null,
    satisfactionComment: doc.satisfactionComment || '',
    history: history.map((h) => ({
      id: String(h._id),
      actorRole: h.actorRole,
      action: h.action,
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      note: h.note,
      isInternal: Boolean(h.isInternal),
      createdAt: h.createdAt,
    })),
  };
}

async function generateUniqueTrackingCode() {
  for (let i = 0; i < 5; i += 1) {
    const code = generateTrackingCode('SLG');
    const exists = await Grievance.findOne({ trackingCode: code }).select('_id').lean();
    if (!exists) return code;
  }
  throw new ApiError(500, 'TRACKING_CODE_ERROR', 'Could not generate a unique tracking code.');
}

function assertWardAccess(user, wardId) {
  if (user?.role?.wardScoped) {
    if (!user.assignedWardIds.includes(String(wardId))) {
      throw new ApiError(
        403,
        'CROSS_WARD_FORBIDDEN',
        'Access denied outside your assigned ward(s).'
      );
    }
  }
}

export async function submitGrievance(payload, { user = null, req }) {
  const [gp, ward] = await Promise.all([
    Panchayat.findOne({ slug: 'salugu' }).select('_id').lean(),
    Ward.findById(payload.wardId).select('_id wardNumber name').lean(),
  ]);

  if (!gp) {
    throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record is missing.');
  }
  if (!ward) {
    throw new ApiError(400, 'INVALID_WARD', 'Selected ward does not exist.');
  }

  const trackingCode = await generateUniqueTrackingCode();
  const lookupToken = generateLookupToken(9); // 12-char URL-safe base64url PIN/token
  const lookupTokenHash = hashValue(lookupToken);

  const grievance = await Grievance.create({
    trackingCode,
    lookupTokenHash,
    panchayatId: gp._id,
    wardId: ward._id,
    category: payload.category,
    title: payload.title,
    description: payload.description,
    contactEmail: payload.contactEmail || '',
    geoConsent: Boolean(payload.geoConsent),
    geoPoint: payload.geoConsent && payload.geoPoint ? payload.geoPoint : null,
    isGuest: !user,
    submittedBy: user ? user.id : null,
    status: 'submitted',
    priority: 'medium',
    isOfficialGovtLinked: false,
  });

  await GrievanceHistory.create({
    grievanceId: grievance._id,
    actorId: user ? user.id : null,
    actorRole: user ? user.role.key : 'public_visitor',
    action: 'created',
    fromStatus: null,
    toStatus: 'submitted',
    note: 'Grievance recorded on SALUGU 360° (internal tracking — not submitted to official govt portals).',
    isInternal: false,
  });

  await recordAuditLog({
    req,
    actorId: user ? user.id : null,
    actorRole: user ? user.role.key : 'public_visitor',
    action: 'grievance.created',
    resourceType: 'grievance',
    resourceId: grievance._id,
    wardId: ward._id,
    afterDiff: { trackingCode, category: grievance.category, isGuest: grievance.isGuest },
  });

  return {
    grievance: serializePublicGrievance({ ...grievance.toObject(), wardId: ward }),
    lookupToken, // Shown ONCE to submitter; never stored in plaintext!
    notice:
      'Save your tracking code and lookup PIN now. Internal platform tracking is separate from official government grievance portals.',
  };
}

export async function trackGrievancePublic({ trackingCode, lookupToken }) {
  const doc = await Grievance.findOne({ trackingCode })
    .select('+lookupTokenHash')
    .populate('wardId', 'wardNumber name')
    .lean();

  if (!doc || !verifyHashedToken(lookupToken, doc.lookupTokenHash)) {
    throw new ApiError(404, 'GRIEVANCE_NOT_FOUND', 'No grievance matched that code and PIN.');
  }

  const history = await GrievanceHistory.find({ grievanceId: doc._id, isInternal: false })
    .sort({ createdAt: 1 })
    .lean();

  return serializePublicGrievance(doc, history);
}

export async function listMyGrievances(user, query) {
  const { page, limit, skip } = parsePagination(query, ['createdAt'], '-createdAt');
  const filter = { submittedBy: user.id };
  if (query.status) filter.status = query.status;

  const [rows, total] = await Promise.all([
    Grievance.find(filter)
      .populate('wardId', 'wardNumber name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Grievance.countDocuments(filter),
  ]);

  return {
    items: rows.map((r) => serializePublicGrievance(r)),
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function listStaffGrievances(user, query) {
  const { page, limit, skip } = parsePagination(query, ['createdAt'], '-createdAt');
  const filter = {};

  if (user.role.wardScoped) {
    if (query.wardId && !user.assignedWardIds.includes(query.wardId)) {
      throw new ApiError(
        403,
        'CROSS_WARD_FORBIDDEN',
        'Access denied outside your assigned ward(s).'
      );
    }
    filter.wardId = query.wardId ? query.wardId : { $in: user.assignedWardIds };
  } else if (query.wardId) {
    filter.wardId = query.wardId;
  }

  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.priority) filter.priority = query.priority;

  const [rows, total] = await Promise.all([
    Grievance.find(filter)
      .populate('wardId', 'wardNumber name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Grievance.countDocuments(filter),
  ]);

  return {
    items: rows.map((r) => serializeStaffGrievance(r)),
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getGrievanceById(id, user) {
  const doc = await Grievance.findById(id).populate('wardId', 'wardNumber name').lean();
  if (!doc) {
    throw new ApiError(404, 'GRIEVANCE_NOT_FOUND', 'Grievance not found.');
  }

  const perms = user.role.permissions || [];
  const isOwner = doc.submittedBy && String(doc.submittedBy) === user.id;
  const canReadAll = perms.includes('grievances:read_all');
  const canReadWard = perms.includes('grievances:read_ward');

  if (!isOwner && !canReadAll && !canReadWard) {
    throw new ApiError(403, 'FORBIDDEN', 'You do not have permission to view this grievance.');
  }
  if (!isOwner && !canReadAll && canReadWard) {
    assertWardAccess(user, doc.wardId?._id || doc.wardId);
  }

  const isStaffView = canReadAll || (canReadWard && !isOwner);
  const history = await GrievanceHistory.find({
    grievanceId: doc._id,
    ...(isStaffView ? {} : { isInternal: false }),
  })
    .sort({ createdAt: 1 })
    .lean();

  return isStaffView
    ? serializeStaffGrievance(doc, history)
    : serializePublicGrievance(doc, history);
}

export async function assignGrievance(id, payload, req) {
  const [grievance, assignee] = await Promise.all([
    Grievance.findById(id),
    User.findOne({ _id: payload.assignedTo, status: 'active' }).select('_id fullName').lean(),
  ]);

  if (!grievance) throw new ApiError(404, 'GRIEVANCE_NOT_FOUND', 'Grievance not found.');
  if (!assignee) throw new ApiError(400, 'INVALID_ASSIGNEE', 'Assignee user is not active.');

  const prevStatus = grievance.status;
  const update = {
    assignedTo: assignee._id,
    department: payload.department || grievance.department,
    status: prevStatus === 'submitted' || prevStatus === 'under_review' ? 'assigned' : prevStatus,
  };
  if (payload.priority) update.priority = payload.priority;
  if (payload.slaDueDate) update.slaDueDate = new Date(payload.slaDueDate);

  const updated = await Grievance.findByIdAndUpdate(
    id,
    { $set: update },
    { returnDocument: 'after' }
  )
    .populate('wardId', 'wardNumber name')
    .lean();

  await GrievanceHistory.create({
    grievanceId: grievance._id,
    actorId: req.user.id,
    actorRole: req.user.role.key,
    action: 'assigned',
    fromStatus: prevStatus,
    toStatus: updated.status,
    note: payload.note || `Assigned to department ${update.department || 'office'}.`,
    isInternal: true,
  });

  await recordAuditLog({
    req,
    action: 'grievance.assigned',
    resourceType: 'grievance',
    resourceId: grievance._id,
    wardId: grievance.wardId,
    beforeDiff: { status: prevStatus },
    afterDiff: {
      status: updated.status,
      department: update.department,
      priority: updated.priority,
    },
  });

  return serializeStaffGrievance(updated);
}

export async function updateGrievanceStatus(id, payload, req) {
  const grievance = await Grievance.findById(id);
  if (!grievance) throw new ApiError(404, 'GRIEVANCE_NOT_FOUND', 'Grievance not found.');

  assertWardAccess(req.user, grievance.wardId);

  const allowedNext = ALLOWED_TRANSITIONS[grievance.status] || [];
  if (!allowedNext.includes(payload.status)) {
    throw new ApiError(
      400,
      'INVALID_STATUS_TRANSITION',
      `Cannot transition grievance from "${grievance.status}" to "${payload.status}".`
    );
  }

  const prevStatus = grievance.status;
  const update = { status: payload.status };
  if (payload.resolutionSummary !== undefined) {
    update.resolutionSummary = payload.resolutionSummary;
  }

  const updated = await Grievance.findByIdAndUpdate(
    id,
    { $set: update },
    { returnDocument: 'after' }
  )
    .populate('wardId', 'wardNumber name')
    .lean();

  await GrievanceHistory.create({
    grievanceId: grievance._id,
    actorId: req.user.id,
    actorRole: req.user.role.key,
    action: payload.status === 'escalated' ? 'escalated' : 'status_changed',
    fromStatus: prevStatus,
    toStatus: payload.status,
    note: payload.note || payload.resolutionSummary || `Status updated to ${payload.status}.`,
    isInternal: Boolean(payload.isInternal),
  });

  await recordAuditLog({
    req,
    action: 'grievance.status_changed',
    resourceType: 'grievance',
    resourceId: grievance._id,
    wardId: grievance.wardId,
    beforeDiff: { status: prevStatus },
    afterDiff: { status: payload.status },
  });

  const history = await GrievanceHistory.find({ grievanceId: grievance._id })
    .sort({ createdAt: 1 })
    .lean();
  return serializeStaffGrievance(updated, history);
}

export async function addGrievanceNote(id, payload, req) {
  const grievance = await Grievance.findById(id).select('_id wardId status').lean();
  if (!grievance) throw new ApiError(404, 'GRIEVANCE_NOT_FOUND', 'Grievance not found.');

  assertWardAccess(req.user, grievance.wardId);

  const entry = await GrievanceHistory.create({
    grievanceId: grievance._id,
    actorId: req.user.id,
    actorRole: req.user.role.key,
    action: 'note_added',
    fromStatus: grievance.status,
    toStatus: grievance.status,
    note: payload.note,
    isInternal: Boolean(payload.isInternal),
  });

  return {
    id: String(entry._id),
    note: entry.note,
    isInternal: entry.isInternal,
    createdAt: entry.createdAt,
  };
}

export async function submitGrievanceFeedback(id, payload, { user = null, req }) {
  const grievance = await Grievance.findById(id).select('+lookupTokenHash');
  if (!grievance) throw new ApiError(404, 'GRIEVANCE_NOT_FOUND', 'Grievance not found.');

  const isOwner = user && grievance.submittedBy && String(grievance.submittedBy) === user.id;
  const hasGuestToken =
    payload.lookupToken && verifyHashedToken(payload.lookupToken, grievance.lookupTokenHash);

  if (!isOwner && !hasGuestToken) {
    throw new ApiError(403, 'FORBIDDEN', 'Only the complainant may submit resolution feedback.');
  }
  if (!['resolved', 'citizen_feedback', 'closed'].includes(grievance.status)) {
    throw new ApiError(400, 'FEEDBACK_NOT_ALLOWED', 'Feedback is available once resolved.');
  }

  const prevStatus = grievance.status;
  const nextStatus = prevStatus === 'resolved' ? 'citizen_feedback' : prevStatus;
  await Grievance.updateOne(
    { _id: grievance._id },
    {
      $set: {
        satisfactionRating: payload.rating,
        satisfactionComment: payload.comment || '',
        status: nextStatus,
      },
    }
  );

  await GrievanceHistory.create({
    grievanceId: grievance._id,
    actorId: user ? user.id : null,
    actorRole: user ? user.role.key : 'public_visitor',
    action: 'feedback_submitted',
    fromStatus: prevStatus,
    toStatus: nextStatus,
    note: `Citizen rating: ${payload.rating}/5`,
    isInternal: false,
  });

  await recordAuditLog({
    req,
    actorId: user ? user.id : null,
    actorRole: user ? user.role.key : 'public_visitor',
    action: 'grievance.feedback_submitted',
    resourceType: 'grievance',
    resourceId: grievance._id,
    wardId: grievance.wardId,
    afterDiff: { rating: payload.rating },
  });

  return { submitted: true, rating: payload.rating, status: nextStatus };
}

export async function reopenGrievance(id, { reason }, req) {
  const grievance = await Grievance.findById(id);
  if (!grievance) throw new ApiError(404, 'GRIEVANCE_NOT_FOUND', 'Grievance not found.');

  const isOwner = grievance.submittedBy && String(grievance.submittedBy) === req.user.id;
  const isStaff = req.user.role.permissions.includes('grievances:update_status');

  if (!isOwner && !isStaff) {
    throw new ApiError(403, 'FORBIDDEN', 'Not authorized to reopen this grievance.');
  }
  if (!isOwner && isStaff) {
    assertWardAccess(req.user, grievance.wardId);
  }
  if (!['resolved', 'citizen_feedback', 'closed'].includes(grievance.status)) {
    throw new ApiError(400, 'REOPEN_NOT_ALLOWED', 'Only resolved or closed grievances may reopen.');
  }

  const prevStatus = grievance.status;
  await Grievance.updateOne({ _id: grievance._id }, { $set: { status: 'reopened' } });
  await GrievanceHistory.create({
    grievanceId: grievance._id,
    actorId: req.user.id,
    actorRole: req.user.role.key,
    action: 'reopened',
    fromStatus: prevStatus,
    toStatus: 'reopened',
    note: reason,
    isInternal: false,
  });

  await recordAuditLog({
    req,
    action: 'grievance.reopened',
    resourceType: 'grievance',
    resourceId: grievance._id,
    wardId: grievance.wardId,
    beforeDiff: { status: prevStatus },
    afterDiff: { status: 'reopened', reason },
  });

  return { reopened: true, status: 'reopened' };
}

export async function getGrievanceAnalytics(user) {
  const matchStage = user.role.wardScoped ? { wardId: { $in: user.assignedWardIds } } : {};

  const [byStatus, byCategory, ratingAgg] = await Promise.all([
    Grievance.aggregate([
      { $match: matchStage },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Grievance.aggregate([
      { $match: matchStage },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Grievance.aggregate([
      { $match: { ...matchStage, satisfactionRating: { $ne: null } } },
      { $group: { _id: null, avg: { $avg: '$satisfactionRating' }, count: { $sum: 1 } } },
    ]),
  ]);

  const toMap = (rows) =>
    rows.reduce((acc, r) => {
      acc[r._id] = r.count;
      return acc;
    }, {});

  return {
    total: byStatus.reduce((s, r) => s + r.count, 0),
    byStatus: toMap(byStatus),
    byCategory: toMap(byCategory),
    satisfaction: {
      average: ratingAgg[0] ? Number(ratingAgg[0].avg.toFixed(2)) : null,
      responses: ratingAgg[0]?.count || 0,
    },
  };
}
