import {
  Announcement,
  DevelopmentProject,
  Grievance,
  Panchayat,
  Representative,
  Ward,
} from '../../models/index.js';
import { getDatabaseStatus } from '../../config/db.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { ApiError } from '../../utils/ApiError.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';

function escapeRegex(input) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializePublicWard(doc) {
  return {
    id: String(doc._id),
    wardNumber: doc.wardNumber,
    name: doc.name,
    habitations: doc.habitations || [],
    geoBoundary: doc.geoBoundary || null,
    aggregateStats: doc.aggregateStats || {
      households: null,
      population: null,
      note: 'Pending official verification',
    },
    infrastructureSummary: doc.infrastructureSummary || {
      schools: null,
      anganwadis: null,
      waterPoints: null,
      streetlights: null,
      roadConditionNote: '',
    },
    priorities: doc.priorities || [],
    verification: {
      status: doc.verification?.status || 'pending_verification',
      sourceTitle: doc.verification?.sourceTitle || '',
      sourceUrl: doc.verification?.sourceUrl || '',
      lastVerifiedDate: doc.verification?.lastVerifiedDate || null,
    },
    updatedAt: doc.updatedAt,
  };
}

export async function listPublicWards(query) {
  const dbStatus = getDatabaseStatus();
  const { page, limit, skip } = parsePagination(query, ['wardNumber'], 'wardNumber');

  if (!dbStatus.ready) {
    return {
      items: [],
      meta: { ...buildPaginationMeta(page, limit, 0), dataSource: 'database_unavailable' },
    };
  }

  const filter = {};
  if (query.verificationStatus) {
    filter['verification.status'] = query.verificationStatus;
  } else if (query.includeSamples !== 'true') {
    filter['verification.status'] = { $in: ['verified', 'pending_verification'] };
  }

  if (query.q) {
    const re = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ 'name.en': re }, { 'name.te': re }, { habitations: re }];
  }

  const [rows, total] = await Promise.all([
    Ward.find(filter).sort({ wardNumber: 1 }).skip(skip).limit(limit).lean(),
    Ward.countDocuments(filter),
  ]);

  return {
    items: rows.map(serializePublicWard),
    meta: { ...buildPaginationMeta(page, limit, total), dataSource: 'mongodb' },
  };
}

export async function getPublicWardByNumber(wardNumber) {
  const dbStatus = getDatabaseStatus();
  if (!dbStatus.ready) {
    throw new ApiError(503, 'DATABASE_UNAVAILABLE', 'Database is currently unavailable.');
  }

  const ward = await Ward.findOne({ wardNumber }).lean();
  if (!ward) {
    throw new ApiError(404, 'WARD_NOT_FOUND', `Ward ${wardNumber} not found.`);
  }

  const [reps, projectRows, grievanceRows, announcements] = await Promise.all([
    Representative.find({ wardId: ward._id, isCurrent: true })
      .select('roleTitle name publicContact termStart termEnd verification.status -_id')
      .lean(),
    DevelopmentProject.aggregate([
      { $match: { wardId: ward._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Grievance.aggregate([
      { $match: { wardId: ward._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Announcement.find({
      wardId: ward._id,
      'verification.status': 'verified',
    })
      .select('type title body isPinned createdAt')
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const toCountMap = (rows) =>
    rows.reduce((acc, r) => {
      acc[r._id] = r.count;
      return acc;
    }, {});

  return {
    ...serializePublicWard(ward),
    representatives: reps,
    indicators: {
      projectsByStatus: toCountMap(projectRows),
      grievancesByStatus: toCountMap(grievanceRows),
    },
    announcements,
  };
}

export async function createWard(payload, req) {
  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp) {
    throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record is missing.');
  }

  const ward = await Ward.create({
    panchayatId: gp._id,
    wardNumber: payload.wardNumber,
    name: payload.name,
    habitations: payload.habitations || [],
    aggregateStats: payload.aggregateStats || {
      households: null,
      population: null,
      note: 'Pending official verification',
    },
    infrastructureSummary: payload.infrastructureSummary || {},
    priorities: payload.priorities || [],
    verification: {
      status: payload.verificationStatus || 'pending_verification',
      sourceTitle: payload.sourceTitle || '',
      sourceUrl: payload.sourceUrl || '',
      lastVerifiedDate: payload.verificationStatus === 'verified' ? new Date() : null,
      reviewerId: req.user.id,
    },
  });

  await recordAuditLog({
    req,
    action: 'ward.created',
    resourceType: 'ward',
    resourceId: ward._id,
    wardId: ward._id,
    afterDiff: { wardNumber: ward.wardNumber, verificationStatus: ward.verification.status },
  });

  return serializePublicWard(ward);
}

export async function updateWard(wardId, payload, req) {
  const ward = await Ward.findById(wardId);
  if (!ward) {
    throw new ApiError(404, 'WARD_NOT_FOUND', 'Ward not found.');
  }

  // Maker-Checker guard: ward-scoped reps cannot self-mark a ward as `verified`.
  const canApproveVerification = req.user.role.permissions.includes('wards:manage');
  if (payload.verificationStatus === 'verified' && !canApproveVerification) {
    throw new ApiError(
      403,
      'VERIFICATION_APPROVAL_REQUIRED',
      'Only Panchayat Admin or Super Admin may mark a ward as verified.'
    );
  }

  const updateSet = {};
  if (payload.name) updateSet.name = payload.name;
  if (payload.habitations) updateSet.habitations = payload.habitations;
  if (payload.priorities) updateSet.priorities = payload.priorities;
  if (payload.aggregateStats) {
    for (const [k, v] of Object.entries(payload.aggregateStats)) {
      if (v !== undefined) updateSet[`aggregateStats.${k}`] = v;
    }
  }
  if (payload.infrastructureSummary) {
    for (const [k, v] of Object.entries(payload.infrastructureSummary)) {
      if (v !== undefined) updateSet[`infrastructureSummary.${k}`] = v;
    }
  }
  if (payload.verificationStatus) {
    updateSet['verification.status'] = payload.verificationStatus;
    if (payload.verificationStatus === 'verified') {
      updateSet['verification.lastVerifiedDate'] = new Date();
      updateSet['verification.reviewerId'] = req.user.id;
    }
  }
  if (payload.sourceTitle !== undefined)
    updateSet['verification.sourceTitle'] = payload.sourceTitle;
  if (payload.sourceUrl !== undefined) updateSet['verification.sourceUrl'] = payload.sourceUrl;

  const updated = await Ward.findByIdAndUpdate(
    wardId,
    { $set: updateSet },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  await recordAuditLog({
    req,
    action: 'ward.updated',
    resourceType: 'ward',
    resourceId: ward._id,
    wardId: ward._id,
    afterDiff: Object.keys(updateSet),
  });

  return serializePublicWard(updated);
}

export async function getWardDashboardSummary(wardId) {
  const ward = await Ward.findById(wardId).lean();
  if (!ward) {
    throw new ApiError(404, 'WARD_NOT_FOUND', 'Ward not found.');
  }

  const [grievanceRows, projectRows, recentAnnouncements] = await Promise.all([
    Grievance.aggregate([
      { $match: { wardId: ward._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    DevelopmentProject.aggregate([
      { $match: { wardId: ward._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Announcement.find({ wardId: ward._id })
      .select('type title verification.status createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const toMap = (rows) =>
    rows.reduce((acc, r) => {
      acc[r._id] = r.count;
      return acc;
    }, {});

  const grievancesByStatus = toMap(grievanceRows);
  const projectsByStatus = toMap(projectRows);
  const totalGrievances = grievanceRows.reduce((s, r) => s + r.count, 0);
  const totalProjects = projectRows.reduce((s, r) => s + r.count, 0);

  return {
    ward: serializePublicWard(ward),
    metrics: {
      totalGrievances,
      openGrievances:
        (grievancesByStatus.submitted || 0) +
        (grievancesByStatus.under_review || 0) +
        (grievancesByStatus.assigned || 0) +
        (grievancesByStatus.in_progress || 0) +
        (grievancesByStatus.reopened || 0) +
        (grievancesByStatus.escalated || 0),
      resolvedGrievances: (grievancesByStatus.resolved || 0) + (grievancesByStatus.closed || 0),
      totalProjects,
      grievancesByStatus,
      projectsByStatus,
    },
    recentAnnouncements,
  };
}
