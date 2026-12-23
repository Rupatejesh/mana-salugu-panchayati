import { Router } from 'express';
import { z } from 'zod';
import { ApiError } from '../../utils/ApiError.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { recordAuditLog } from '../../middleware/audit.js';
import { validate } from '../../middleware/validate.js';
import { getDatabaseStatus } from '../../config/db.js';
import {
  AuditLog,
  CommunityInstitution,
  CommunityProposal,
  CommunityResource,
  CulturalEvent,
  DevelopmentProject,
  FinancialTransaction,
  GeographicFeature,
  GramSabhaMeeting,
  Grievance,
  HeritageArticle,
  LegalArticle,
  LegalSource,
  MediaAlbum,
  MediaAsset,
  Resolution,
  Scheme,
  Setting,
  User,
  Ward,
} from '../../models/index.js';
import { isSafeExternalHttpsUrl } from '../media/mediaSecurity.js';
import { getNotificationAdaptersStatus } from '../notifications/deliveryAdapters.js';
import { getAiProviderStatus } from '../ai/aiProvider.js';
import { SEARCH_CATEGORIES } from '../search/search.service.js';

const router = Router();

const auditQuerySchema = z.object({
  action: z.string().trim().max(80).optional(),
  resourceType: z.string().trim().max(80).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});

const anthemUpdateSchema = z
  .object({
    audioConfigured: z.boolean(),
    title: z.object({
      en: z.string().trim().min(2).max(150),
      te: z.string().trim().max(250).default(''),
    }),
    subtitle: z
      .object({
        en: z.string().trim().max(200).default(''),
        te: z.string().trim().max(300).default(''),
      })
      .optional(),
    audioUrl: z.string().max(500).nullable().optional(),
    artworkUrl: z.string().max(500).nullable().optional(),
    lyricsTe: z.array(z.string().max(300)).max(200).optional(),
    lyricsEn: z.array(z.string().max(300)).max(200).optional(),
    credits: z.string().trim().max(500).nullable().optional(),
    rightsConfirmed: z.boolean().default(false),
    publicationStatus: z.enum(['draft', 'published']).default('draft'),
  })
  .strict();

const launchIntroSchema = z
  .object({
    enabled: z.boolean(),
  })
  .strict();

function neutralizeCsvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  const dangerous = /^[=+\-@\t\r]/.test(s);
  return `"${dangerous ? `'${s}` : s}"`;
}

function sanitizeAuditEntry(doc) {
  // Never expose passwords, tokens, raw IPs, or personal grievance notes.
  return {
    id: String(doc._id),
    actorRole: doc.actorRole,
    actorId: doc.actorId ? String(doc.actorId) : null,
    action: doc.action,
    resourceType: doc.resourceType,
    resourceId: doc.resourceId ? String(doc.resourceId) : null,
    wardId: doc.wardId ? String(doc.wardId) : null,
    afterDiff: doc.afterDiff || null,
    createdAt: doc.createdAt,
  };
}

// --- 1. Real Intelligent Administration Overview Dashboard ---
router.get('/overview', authenticate, authorize('analytics:read'), async (_req, res, next) => {
  try {
    const [
      users,
      wards,
      grievancesTotal,
      grievancesOpen,
      meetings,
      resolutions,
      proposalsPending,
      legalTotal,
      legalPending,
      legalSources,
      schemesTotal,
      schemesPending,
      communityTotal,
      communityPending,
      institutions,
      projects,
      transactions,
      heritageTotal,
      heritagePending,
      events,
      albums,
      mediaPending,
      mediaWithdrawn,
      gisFeatures,
      recentActivity,
      anthemSetting,
    ] = await Promise.all([
      User.countDocuments(),
      Ward.countDocuments(),
      Grievance.countDocuments(),
      Grievance.countDocuments({ status: { $nin: ['resolved', 'closed', 'rejected'] } }),
      GramSabhaMeeting.countDocuments(),
      Resolution.countDocuments(),
      CommunityProposal.countDocuments({ moderationStatus: 'pending' }),
      LegalArticle.countDocuments(),
      LegalArticle.countDocuments({ 'verification.status': 'pending_verification' }),
      LegalSource.countDocuments(),
      Scheme.countDocuments(),
      Scheme.countDocuments({ 'verification.status': 'pending_verification' }),
      CommunityResource.countDocuments(),
      CommunityResource.countDocuments({ 'verification.status': 'pending_verification' }),
      CommunityInstitution.countDocuments(),
      DevelopmentProject.countDocuments(),
      FinancialTransaction.countDocuments(),
      HeritageArticle.countDocuments(),
      HeritageArticle.countDocuments({ 'verification.status': 'pending_verification' }),
      CulturalEvent.countDocuments(),
      MediaAlbum.countDocuments(),
      MediaAsset.countDocuments({ editorialStatus: { $in: ['draft', 'in_review'] } }),
      MediaAsset.countDocuments({ editorialStatus: 'withdrawn' }),
      GeographicFeature.countDocuments(),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).lean(),
      Setting.findOne({ key: 'officialAnthem' }).lean(),
    ]);

    const dbStatus = getDatabaseStatus();

    res.json({
      success: true,
      data: {
        system: {
          databaseConnected: dbStatus.ready,
          dbName: dbStatus.dbName || null,
          uptimeSeconds: Math.round(process.uptime()),
          nodeVersion: process.version,
          timestamp: new Date().toISOString(),
        },
        counts: {
          users,
          wards,
          grievances: { total: grievancesTotal, open: grievancesOpen },
          governance: { meetings, resolutions, proposalsPending },
          legal: { articles: legalTotal, pendingVerification: legalPending, sources: legalSources },
          schemes: { total: schemesTotal, pendingVerification: schemesPending },
          community: {
            resources: communityTotal,
            pendingVerification: communityPending,
            institutions,
          },
          development: {
            projects,
            transactions,
            reconciledTotalPaise: null, // Honest null — never guessed as ₹0!
          },
          heritage: {
            articles: heritageTotal,
            pendingVerification: heritagePending,
            events,
          },
          media: { albums, pendingModeration: mediaPending, withdrawn: mediaWithdrawn },
          gis: { features: gisFeatures, hasVerifiedBoundary: false },
        },
        pendingVerificationTotal:
          legalPending + schemesPending + communityPending + heritagePending,
        anthemConfigured: Boolean(anthemSetting?.value?.audioConfigured),
        recentActivity: recentActivity.map(sanitizeAuditEntry),
      },
    });
  } catch (err) {
    next(err);
  }
});

// --- 2. Unified Maker-Checker Verification Centre Queue ---
router.get(
  '/verification-queue',
  authenticate,
  authorize('analytics:read'),
  async (req, res, next) => {
    try {
      const moduleFilter = typeof req.query.module === 'string' ? req.query.module : '';
      const queue = [];

      const pushDocs = (docs, moduleKey, titleFn, slugKey = 'slug') => {
        for (const d of docs) {
          queue.push({
            id: String(d._id),
            module: moduleKey,
            slug: d[slugKey] || '',
            title: titleFn(d),
            verificationStatus: d.verification?.status || 'pending_verification',
            editorialStatus: d.editorialStatus || 'draft',
            culturalConsentStatus: d.culturalConsentStatus || d.consentStatus || 'not_applicable',
            updatedAt: d.updatedAt,
          });
        }
      };

      const need = (m) => !moduleFilter || moduleFilter === m;

      const tasks = [];
      if (need('legal')) {
        tasks.push(
          LegalArticle.find({
            'verification.status': { $in: ['pending_verification', 'outdated'] },
          })
            .select('slug title verification.status editorialStatus updatedAt')
            .limit(30)
            .lean()
            .then((d) => pushDocs(d, 'legal', (x) => x.title?.en || x.slug))
        );
      }
      if (need('schemes')) {
        tasks.push(
          Scheme.find({ 'verification.status': { $in: ['pending_verification', 'outdated'] } })
            .select('slug name verification.status editorialStatus updatedAt')
            .limit(30)
            .lean()
            .then((d) => pushDocs(d, 'schemes', (x) => x.name?.en || x.slug))
        );
      }
      if (need('community')) {
        tasks.push(
          CommunityResource.find({ 'verification.status': 'pending_verification' })
            .select('slug title domain verification.status editorialStatus updatedAt')
            .limit(30)
            .lean()
            .then((d) => pushDocs(d, 'community', (x) => x.title?.en || x.slug))
        );
      }
      if (need('development')) {
        tasks.push(
          DevelopmentProject.find({
            $or: [
              { editorialStatus: { $in: ['draft', 'in_review'] } },
              { 'verification.status': 'pending_verification' },
            ],
          })
            .select('slug title verification.status editorialStatus updatedAt')
            .limit(30)
            .lean()
            .then((d) => pushDocs(d, 'development', (x) => x.title?.en || x.slug))
        );
      }
      if (need('heritage')) {
        tasks.push(
          HeritageArticle.find({
            $or: [
              { 'verification.status': 'pending_verification' },
              { culturalConsentStatus: 'pending' },
            ],
          })
            .select(
              'slug title verification.status editorialStatus culturalConsentStatus updatedAt'
            )
            .limit(30)
            .lean()
            .then((d) => pushDocs(d, 'heritage', (x) => x.title?.en || x.slug))
        );
      }
      if (need('gis')) {
        tasks.push(
          GeographicFeature.find({ 'verification.status': 'pending_verification' })
            .select('slug name verification.status editorialStatus updatedAt')
            .limit(30)
            .lean()
            .then((d) => pushDocs(d, 'gis', (x) => x.name?.en || x.slug))
        );
      }
      await Promise.all(tasks);

      res.json({
        success: true,
        data: queue,
        meta: { total: queue.length, makerCheckerEnforced: true },
      });
    } catch (err) {
      next(err);
    }
  }
);

// --- 3. Moderation Queue ---
router.get(
  '/moderation',
  authenticate,
  authorize('community:moderate'),
  async (_req, res, next) => {
    try {
      const [proposals, mediaDrafts, withdrawnHeritage] = await Promise.all([
        CommunityProposal.find({ moderationStatus: 'pending' })
          .select('trackingCode title category moderationStatus createdAt')
          .sort({ createdAt: -1 })
          .limit(30)
          .lean(),
        MediaAsset.find({ editorialStatus: { $in: ['draft', 'in_review'] } })
          .select(
            'storageKey assetType caption photographer license consentStatus editorialStatus createdAt'
          )
          .sort({ createdAt: -1 })
          .limit(30)
          .lean(),
        HeritageArticle.find({ editorialStatus: 'withdrawn' })
          .select('slug title culturalConsentStatus editorialStatus updatedAt')
          .limit(20)
          .lean(),
      ]);

      res.json({
        success: true,
        data: {
          pendingProposals: proposals.map((p) => ({
            id: String(p._id),
            trackingCode: p.trackingCode,
            title: p.title,
            category: p.category,
            moderationStatus: p.moderationStatus,
            createdAt: p.createdAt,
          })),
          pendingMedia: mediaDrafts.map((m) => ({
            id: String(m._id),
            storageKey: m.storageKey,
            assetType: m.assetType,
            caption: m.caption,
            photographer: m.photographer,
            license: m.license,
            consentStatus: m.consentStatus,
            editorialStatus: m.editorialStatus,
          })),
          withdrawnHeritage: withdrawnHeritage.map((h) => ({
            id: String(h._id),
            slug: h.slug,
            title: h.title,
            culturalConsentStatus: h.culturalConsentStatus,
            editorialStatus: h.editorialStatus,
          })),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// --- 4. Read-Only Audit Log Viewer & Formula-Safe CSV Export ---
router.get(
  '/audit-logs',
  authenticate,
  authorize('audit:read'),
  validate({ query: auditQuerySchema }),
  async (req, res, next) => {
    try {
      const q = req.validated.query;
      const filter = {};
      if (q.action) filter.action = q.action;
      if (q.resourceType) filter.resourceType = q.resourceType;
      if (q.from || q.to) {
        filter.createdAt = {};
        if (q.from) filter.createdAt.$gte = new Date(q.from);
        if (q.to) filter.createdAt.$lte = new Date(q.to);
      }

      const skip = (q.page - 1) * q.limit;
      const [items, total] = await Promise.all([
        AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(q.limit).lean(),
        AuditLog.countDocuments(filter),
      ]);

      res.json({
        success: true,
        data: items.map(sanitizeAuditEntry),
        meta: { page: q.page, limit: q.limit, total, totalPages: Math.ceil(total / q.limit) },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/audit-logs/export', authenticate, authorize('audit:read'), async (_req, res, next) => {
  try {
    const rows = await AuditLog.find().sort({ createdAt: -1 }).limit(500).lean();
    const header = ['id', 'createdAt', 'actorRole', 'action', 'resourceType', 'resourceId'].join(
      ','
    );
    const body = rows.map((r) =>
      [r._id, r.createdAt?.toISOString(), r.actorRole, r.action, r.resourceType, r.resourceId]
        .map(neutralizeCsvCell)
        .join(',')
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="salugu360-audit-logs.csv"');
    res.send([header, ...body].join('\n'));
  } catch (err) {
    next(err);
  }
});

// --- 5. Official Mana Salugu Anthem Admin Config (Zero Autoplay Enforced!) ---
router.get('/anthem', authenticate, authorize('analytics:read'), async (_req, res, next) => {
  try {
    const setting = await Setting.findOne({ key: 'officialAnthem' }).lean();
    res.json({
      success: true,
      data: setting?.value || {
        audioConfigured: false,
        title: { en: 'Mana Salugu — Official Anthem', te: 'మన సలుగు — అధికారిక గీతం' },
        autoplayAllowed: false,
        publicationStatus: 'draft',
        rightsConfirmed: false,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/anthem',
  authenticate,
  authorize('settings:manage'),
  validate({ body: anthemUpdateSchema }),
  async (req, res, next) => {
    try {
      const b = req.validated.body;
      if (b.audioUrl && !b.audioUrl.startsWith('/audio/') && !isSafeExternalHttpsUrl(b.audioUrl)) {
        throw new ApiError(
          400,
          'UNSAFE_AUDIO_URL',
          'Audio URL must be local /audio/ or public HTTPS.'
        );
      }
      if (
        b.artworkUrl &&
        !b.artworkUrl.startsWith('/images/') &&
        !isSafeExternalHttpsUrl(b.artworkUrl)
      ) {
        throw new ApiError(
          400,
          'UNSAFE_ARTWORK_URL',
          'Artwork URL must be local /images/ or public HTTPS.'
        );
      }
      if (b.audioConfigured && (!b.audioUrl || !b.rightsConfirmed)) {
        throw new ApiError(
          400,
          'RIGHTS_CONFIRMATION_REQUIRED',
          'Enabling the official anthem requires an audio URL and explicit rights confirmation.'
        );
      }

      const value = {
        ...b,
        autoplayAllowed: false, // Permanently locked to false!
        updatedAt: new Date().toISOString(),
      };
      await Setting.updateOne(
        { key: 'officialAnthem' },
        {
          $set: {
            key: 'officialAnthem',
            value,
            isPublic: b.publicationStatus === 'published',
            description: 'Official Mana Salugu Anthem configuration (autoplay disabled).',
          },
        },
        { upsert: true }
      );

      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'anthem.updated',
        resourceType: 'setting',
        afterDiff: {
          audioConfigured: value.audioConfigured,
          publicationStatus: value.publicationStatus,
          autoplayAllowed: false,
        },
      });
      res.json({ success: true, data: value });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/settings/launch-intro',
  authenticate,
  authorize('settings:manage'),
  validate({ body: launchIntroSchema }),
  async (req, res, next) => {
    try {
      const value = { enabled: req.validated.body.enabled };
      await Setting.updateOne(
        { key: 'grandLaunchIntro' },
        {
          $set: {
            key: 'grandLaunchIntro',
            value,
            isPublic: true,
            description: 'Optional skippable Eastern Ghats Grand Launch welcome overlay.',
          },
        },
        { upsert: true }
      );
      await recordAuditLog({
        req,
        actorId: req.user.id,
        actorRole: req.user.role.key,
        action: 'settings.launch_intro_updated',
        resourceType: 'setting',
        afterDiff: value,
      });
      res.json({ success: true, data: value });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/intelligence-status', authenticate, authorize('analytics:read'), (_req, res) => {
  res.json({
    success: true,
    data: {
      search: {
        engine: 'mongodb_indexed_bilingual_fallback',
        eligibleCategories: SEARCH_CATEGORIES,
        excludesPrivateGrievances: true,
        excludesRestrictedCultural: true,
      },
      notifications: getNotificationAdaptersStatus(),
      ai: getAiProviderStatus(),
    },
  });
});

export default router;
