import mongoose from 'mongoose';
import { ApiError } from '../../utils/ApiError.js';
import {
  DevelopmentProject,
  FinancialTransaction,
  Panchayat,
  PROJECT_CATEGORIES,
  Ward,
} from '../../models/index.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { FUNDING_SOURCE_GUIDES } from './development.data.js';
import { sumPaiseStrict } from './money.utils.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeProject(doc, { includeHistory = false } = {}) {
  return {
    id: String(doc._id),
    slug: doc.slug || '',
    projectRef: doc.projectRef || '',
    scope: doc.scope || 'ward',
    wardId: doc.wardId ? String(doc.wardId) : null,
    title: doc.title,
    description: doc.description || { en: '', te: '' },
    category: doc.category,
    financialYear: doc.financialYear,
    fundingSourceName: doc.fundingSourceName || '',
    implementingDept: doc.implementingDept || '',
    adminSanctionRef: doc.adminSanctionRef || '',
    techSanctionRef: doc.techSanctionRef || '',
    // Exact integer paise — null stays null (unknown), NEVER coerced to 0!
    financialsPaise: {
      proposed: doc.proposedPaise ?? null,
      sanctioned: doc.sanctionedPaise ?? null,
      allocated: doc.allocatedPaise ?? null,
      released: doc.releasedPaise ?? null,
      committed: doc.committedPaise ?? null,
      expenditure: doc.expenditurePaise ?? null,
      refund: doc.refundPaise ?? null,
      reconciledBalance: doc.reconciledBalancePaise ?? null,
    },
    startDate: doc.startDate || null,
    expectedEndDate: doc.expectedEndDate || null,
    actualStartDate: doc.actualStartDate || null,
    actualEndDate: doc.actualEndDate || null,
    progressPercent: doc.progressPercent ?? null,
    status: doc.status,
    editorialStatus: doc.editorialStatus || 'draft',
    documents: doc.documents || [],
    relatedResolutionIds: (doc.relatedResolutionIds || []).map(String),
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

function assertWardScope(user, wardId) {
  if (user?.role?.wardScoped) {
    if (!wardId || !user.assignedWardIds.includes(String(wardId))) {
      throw new ApiError(
        403,
        'CROSS_WARD_FORBIDDEN',
        'Access denied outside your assigned ward(s).'
      );
    }
  }
}

export async function listPublicProjects(query) {
  const filter = { editorialStatus: 'published' };
  if (query.category) filter.category = query.category;
  if (query.financialYear) filter.financialYear = query.financialYear;
  if (query.wardId) filter.wardId = query.wardId;
  if (query.status) filter.status = query.status;
  if (query.fundingSourceName) {
    filter.fundingSourceName = new RegExp(escapeRegex(query.fundingSourceName), 'i');
  }
  if (query.q) {
    const rx = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [
      { 'title.en': rx },
      { 'title.te': rx },
      { projectRef: rx },
      { implementingDept: rx },
    ];
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    DevelopmentProject.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit).lean(),
    DevelopmentProject.countDocuments(filter),
  ]);

  return {
    items: items.map((d) => serializeProject(d)),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
      dataSource: 'mongodb',
    },
  };
}

export async function getPublicProjectBySlug(slug) {
  const doc = await DevelopmentProject.findOne({ slug, editorialStatus: 'published' }).lean();
  if (!doc) {
    throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Published development project not found.');
  }
  const transactions = await FinancialTransaction.find({
    projectId: doc._id,
    editorialStatus: 'published',
  })
    .sort({ transactionDate: -1 })
    .lean();

  return {
    ...serializeProject(doc, { includeHistory: true }),
    transactions: transactions.map((tx) => ({
      id: String(tx._id),
      txType: tx.txType,
      amountPaise: tx.amountPaise,
      financialYear: tx.financialYear,
      voucherRef: tx.voucherRef,
      transactionDate: tx.transactionDate,
      description: tx.description,
      isReversal: Boolean(tx.isReversal),
      reversalOfId: tx.reversalOfId ? String(tx.reversalOfId) : null,
      verificationStatus: tx.verification?.status || 'pending_verification',
    })),
  };
}

/**
 * Real MongoDB aggregation using strict integer-paise sums (`null` stays `null` — NEVER fakes ₹0!).
 * Sums strictly at the project grain (NEVER double-counts transactions alongside project totals).
 */
export async function getFinancialDashboard(query) {
  const filter = { editorialStatus: 'published' };
  if (query.financialYear) filter.financialYear = query.financialYear;
  if (query.wardId) filter.wardId = query.wardId;
  if (query.category) filter.category = query.category;
  if (query.fundingSourceName) {
    filter.fundingSourceName = new RegExp(escapeRegex(query.fundingSourceName), 'i');
  }

  const projects = await DevelopmentProject.find(filter).lean();

  const byCategoryMap = new Map();
  const byStatusMap = new Map();
  let verifiedCount = 0;
  let pendingCount = 0;

  for (const p of projects) {
    byStatusMap.set(p.status, (byStatusMap.get(p.status) || 0) + 1);
    if (p.verification?.status === 'verified') verifiedCount += 1;
    else pendingCount += 1;

    if (!byCategoryMap.has(p.category)) {
      byCategoryMap.set(p.category, {
        category: p.category,
        count: 0,
        sanctioned: [],
        expenditure: [],
      });
    }
    const bucket = byCategoryMap.get(p.category);
    bucket.count += 1;
    bucket.sanctioned.push(p.sanctionedPaise);
    bucket.expenditure.push(p.expenditurePaise);
  }

  const byCategory = Array.from(byCategoryMap.values()).map((b) => ({
    category: b.category,
    count: b.count,
    sanctionedPaise: sumPaiseStrict(b.sanctioned),
    expenditurePaise: sumPaiseStrict(b.expenditure),
  }));

  const byStatus = Array.from(byStatusMap.entries()).map(([status, count]) => ({ status, count }));

  return {
    dataSource: 'mongodb',
    unit: 'integer_paise',
    totalProjects: projects.length,
    verifiedProjects: verifiedCount,
    pendingProjects: pendingCount,
    totalsPaise: {
      proposed: sumPaiseStrict(projects.map((p) => p.proposedPaise)),
      sanctioned: sumPaiseStrict(projects.map((p) => p.sanctionedPaise)),
      allocated: sumPaiseStrict(projects.map((p) => p.allocatedPaise)),
      released: sumPaiseStrict(projects.map((p) => p.releasedPaise)),
      committed: sumPaiseStrict(projects.map((p) => p.committedPaise)),
      expenditure: sumPaiseStrict(projects.map((p) => p.expenditurePaise)),
      refund: sumPaiseStrict(projects.map((p) => p.refundPaise)),
      // Reconciled balance is ONLY summed when explicitly reconciled — never guessed by subtraction!
      reconciledBalance: sumPaiseStrict(projects.map((p) => p.reconciledBalancePaise)),
    },
    byCategory,
    byStatus,
    doubleCountGuard:
      'Project-grain totals only; ledger transactions are displayed separately per project and never added on top of project totals.',
    generatedAt: new Date().toISOString(),
  };
}

export async function getProjectCategoriesSummary() {
  const counts = await DevelopmentProject.aggregate([
    { $match: { editorialStatus: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [c._id, c.count]));
  return PROJECT_CATEGORIES.map((category) => ({
    category,
    count: map.get(category) || 0,
  }));
}

export function getFundingInfo() {
  return FUNDING_SOURCE_GUIDES;
}

// --- RBAC Maker-Checker Project & Financial Ledger Operations ---
export async function createProjectDraft(payload, { user, req }) {
  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp) throw new ApiError(503, 'FOUNDATION_NOT_SEEDED', 'Salugu GP root record missing.');

  assertWardScope(user, payload.wardId);

  if (payload.wardId) {
    const wardExists = await Ward.findById(payload.wardId).select('_id').lean();
    if (!wardExists) throw new ApiError(400, 'INVALID_WARD', 'Selected ward does not exist.');
  }

  const slugExists = await DevelopmentProject.findOne({ slug: payload.slug }).select('_id').lean();
  if (slugExists) throw new ApiError(409, 'SLUG_EXISTS', 'Project slug already exists.');

  const { changeSummary, ...fields } = payload;
  const created = await DevelopmentProject.create({
    ...fields,
    panchayatId: gp._id,
    wardId: payload.wardId || null,
    editorialStatus: 'draft',
    authorId: user.id,
    version: 1,
    versionHistory: [
      {
        version: 1,
        summary: changeSummary || 'Initial project draft created.',
        editorialStatus: 'draft',
        updatedBy: user.id,
        updatedAt: new Date(),
      },
    ],
    verification: { status: 'pending_verification', lastVerifiedDate: null },
  });

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'project.created',
    resourceType: 'development_project',
    resourceId: created._id,
    wardId: created.wardId,
    afterDiff: { slug: created.slug, financialYear: created.financialYear },
  });

  return serializeProject(created.toObject(), { includeHistory: true });
}

export async function updateProjectDraft(id, payload, { user, req }) {
  const doc = await DevelopmentProject.findById(id);
  if (!doc) throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Development project not found.');

  assertWardScope(user, doc.wardId);

  const { changeSummary, ...fields } = payload;
  Object.assign(doc, fields);
  doc.version = (doc.version || 1) + 1;
  doc.editorialStatus = 'draft';
  doc.verification.status = 'pending_verification';
  doc.versionHistory.push({
    version: doc.version,
    summary: changeSummary || 'Project updated; re-verification required.',
    editorialStatus: 'draft',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'project.updated',
    resourceType: 'development_project',
    resourceId: doc._id,
    wardId: doc.wardId,
    afterDiff: { slug: doc.slug, version: doc.version },
  });

  return serializeProject(doc.toObject(), { includeHistory: true });
}

export async function verifyProject(id, { reviewNotes }, { user, req }) {
  const doc = await DevelopmentProject.findById(id);
  if (!doc) throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Development project not found.');

  if (doc.authorId && String(doc.authorId) === String(user.id)) {
    throw new ApiError(
      403,
      'SELF_VERIFICATION_BLOCKED',
      'Maker-Checker policy: the author of a project cannot independently verify it.'
    );
  }

  doc.editorialStatus = 'verified';
  doc.verification.status = 'verified';
  doc.verification.reviewerId = user.id;
  doc.verification.reviewNotes = reviewNotes;
  doc.verification.lastVerifiedDate = new Date();
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: `Verified: ${reviewNotes}`,
    editorialStatus: 'verified',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'project.verified',
    resourceType: 'development_project',
    resourceId: doc._id,
    wardId: doc.wardId,
    afterDiff: { slug: doc.slug, verificationStatus: 'verified' },
  });

  return serializeProject(doc.toObject(), { includeHistory: true });
}

export async function publishProject(id, { user, req }) {
  const doc = await DevelopmentProject.findById(id);
  if (!doc) throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Development project not found.');
  if (doc.editorialStatus !== 'verified') {
    throw new ApiError(
      400,
      'VERIFICATION_REQUIRED',
      'Project must be independently verified before publishing.'
    );
  }

  doc.editorialStatus = 'published';
  doc.versionHistory.push({
    version: doc.version || 1,
    summary: 'Published to Development & Financial Transparency portal.',
    editorialStatus: 'published',
    updatedBy: user.id,
    updatedAt: new Date(),
  });
  await doc.save();

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'project.published',
    resourceType: 'development_project',
    resourceId: doc._id,
    wardId: doc.wardId,
    afterDiff: { slug: doc.slug, editorialStatus: 'published' },
  });

  return serializeProject(doc.toObject(), { includeHistory: true });
}

export async function recordTransaction(payload, { user, req }) {
  const project = await DevelopmentProject.findById(payload.projectId)
    .select('_id panchayatId wardId')
    .lean();
  if (!project) throw new ApiError(404, 'PROJECT_NOT_FOUND', 'Project not found.');

  const duplicate = await FinancialTransaction.findOne({ idempotencyKey: payload.idempotencyKey })
    .select('_id')
    .lean();
  if (duplicate) {
    throw new ApiError(
      409,
      'DUPLICATE_TRANSACTION',
      'A financial transaction with this idempotencyKey already exists.'
    );
  }

  const tx = await FinancialTransaction.create({
    ...payload,
    panchayatId: project.panchayatId,
    transactionDate: new Date(payload.transactionDate),
    editorialStatus: 'draft',
    createdBy: user.id,
    verification: { status: 'pending_verification' },
  });

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'financial_tx.created',
    resourceType: 'financial_transaction',
    resourceId: tx._id,
    wardId: project.wardId,
    afterDiff: {
      txType: tx.txType,
      amountPaise: tx.amountPaise,
      idempotencyKey: tx.idempotencyKey,
    },
  });

  return {
    id: String(tx._id),
    projectId: String(tx.projectId),
    idempotencyKey: tx.idempotencyKey,
    txType: tx.txType,
    amountPaise: tx.amountPaise,
    financialYear: tx.financialYear,
    editorialStatus: tx.editorialStatus,
  };
}

export async function reverseTransaction(id, { idempotencyKey, reason }, { user, req }) {
  const dup = await FinancialTransaction.findOne({ idempotencyKey }).select('_id').lean();
  if (dup) {
    throw new ApiError(409, 'DUPLICATE_TRANSACTION', 'Reversal idempotencyKey already exists.');
  }

  const current = await FinancialTransaction.findById(id)
    .select('_id isReversal editorialStatus')
    .lean();
  if (!current) throw new ApiError(404, 'TRANSACTION_NOT_FOUND', 'Transaction not found.');
  if (current.isReversal || current.editorialStatus === 'reversed') {
    throw new ApiError(409, 'ALREADY_REVERSED', 'Transaction is already reversed.');
  }

  const previousStatus = current.editorialStatus;
  let original = null;
  let reversal = null;
  let usedNativeTransaction = false;

  const isReplicaSet = Boolean(
    mongoose.connection?.client?.topology?.description?.setName ||
    mongoose.connection?.host?.includes('mongodb.net')
  );

  // Prefer native MongoDB multi-document ACID transaction on replica sets (e.g., Atlas M0+).
  if (isReplicaSet) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        original = await FinancialTransaction.findOneAndUpdate(
          { _id: id, isReversal: false, editorialStatus: previousStatus },
          { $set: { editorialStatus: 'reversed' } },
          { returnDocument: 'after', session }
        );
        if (!original) {
          throw new ApiError(409, 'ALREADY_REVERSED', 'Transaction is already reversed.');
        }
        const [createdRev] = await FinancialTransaction.create(
          [
            {
              panchayatId: original.panchayatId,
              projectId: original.projectId,
              fundingSourceId: original.fundingSourceId,
              idempotencyKey,
              financialYear: original.financialYear,
              txType: original.txType,
              amountPaise: original.amountPaise,
              voucherRef: original.voucherRef,
              transactionDate: new Date(),
              description: `REVERSAL: ${reason}`,
              isReversal: true,
              reversalOfId: original._id,
              editorialStatus: 'published',
              createdBy: user.id,
              verification: {
                status: 'verified',
                reviewNotes: reason,
                lastVerifiedDate: new Date(),
              },
            },
          ],
          { session }
        );
        reversal = createdRev;
      });
      usedNativeTransaction = true;
    } finally {
      await session.endSession();
    }
  } else {
    // Standalone fallback (e.g., single-node test server): atomic CAS + compensating rollback.
    original = await FinancialTransaction.findOneAndUpdate(
      { _id: id, isReversal: false, editorialStatus: previousStatus },
      { $set: { editorialStatus: 'reversed' } },
      { returnDocument: 'after' }
    );

    if (!original) {
      throw new ApiError(409, 'ALREADY_REVERSED', 'Transaction is already reversed.');
    }

    try {
      reversal = await FinancialTransaction.create({
        panchayatId: original.panchayatId,
        projectId: original.projectId,
        fundingSourceId: original.fundingSourceId,
        idempotencyKey,
        financialYear: original.financialYear,
        txType: original.txType,
        amountPaise: original.amountPaise,
        voucherRef: original.voucherRef,
        transactionDate: new Date(),
        description: `REVERSAL: ${reason}`,
        isReversal: true,
        reversalOfId: original._id,
        editorialStatus: 'published',
        createdBy: user.id,
        verification: { status: 'verified', reviewNotes: reason, lastVerifiedDate: new Date() },
      });
    } catch (err) {
      // Compensating rollback so original transaction is NEVER stuck as `reversed` without a reversal doc.
      await FinancialTransaction.updateOne(
        { _id: original._id, editorialStatus: 'reversed' },
        { $set: { editorialStatus: previousStatus } }
      );
      throw err;
    }
  }

  await recordAuditLog({
    req,
    actorId: user.id,
    actorRole: user.role.key,
    action: 'financial_tx.reversed',
    resourceType: 'financial_transaction',
    resourceId: reversal._id,
    afterDiff: {
      reversalOfId: String(original._id),
      reason,
      amountPaise: reversal.amountPaise,
      usedNativeTransaction,
    },
  });

  return {
    originalId: String(original._id),
    reversalId: String(reversal._id),
    isReversal: true,
    amountPaise: reversal.amountPaise,
    usedNativeTransaction,
  };
}
