import { Router } from 'express';
import { z } from 'zod';
import { getDatabaseStatus } from '../../config/db.js';
import { validate } from '../../middleware/validate.js';
import {
  Announcement,
  DevelopmentProject,
  LegalArticle,
  Panchayat,
  Representative,
  Scheme,
  Setting,
  Ward,
} from '../../models/index.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { buildPaginationMeta, parsePagination } from '../../utils/pagination.js';

const router = Router();

const announcementsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  type: z.enum(['notice', 'news', 'emergency']).optional(),
  includeSamples: z.enum(['true', 'false']).optional(),
});

const FALLBACK_PANCHAYAT_PROFILE = {
  slug: 'salugu',
  name: { en: 'Salugu Gram Panchayat', te: 'సలుగు గ్రామ పంచాయతీ' },
  tagline: {
    en: 'Every Home. Every Voice. Every Ward.',
    te: 'ప్రతి ఇల్లు. ప్రతి స్వరం. ప్రతి వార్డు.',
  },
  secondaryTagline: {
    en: 'Connecting Communities. Protecting Rights. Transforming Governance.',
    te: 'సమాజాలను కలుపుతూ. హక్కులను కాపాడుతూ. పాలనను మారుస్తూ.',
  },
  isIndependentInitiative: true,
  officialGovtAffiliation: false,
  disclaimer: {
    en: 'Independent digital governance initiative — not an official government website unless formally authorized.',
    te: 'ఇది స్వతంత్ర డిజిటల్ పాలనా వేదిక — అధికారిక ప్రభుత్వ అనుమతి పొందే వరకు అధికారిక ప్రభుత్వ వెబ్‌సైట్ కాదు.',
  },
  location: {
    mandal: { en: 'Paderu (pending verification)', te: 'పాడేరు (ధృవీకరణ పెండింగ్)' },
    district: { en: 'Alluri Sitharama Raju', te: 'అల్లూరి సీతారామరాజు' },
    state: { en: 'Andhra Pradesh', te: 'ఆంధ్రప్రదేశ్' },
    country: { en: 'India', te: 'భారతదేశం' },
    pincode: '531024',
  },
  preliminaryIdentifiers: {
    gpLgdCode: null,
    candidateGpLgdCodeNote:
      'Secondary directories list 212197 — verify on lgdirectory.gov.in before publishing.',
    declaredWardCount: null,
    candidateWardCountNote:
      'Initial planning assumes 18 wards; pending official MPDO/SEC confirmation.',
  },
  demographics: {
    totalPopulation: null,
    totalHouseholds: null,
    note: {
      en: 'Pending official verification of GP-wide Census totals across all constituent villages.',
      te: 'అన్ని అనుబంధ గ్రామాల జనాభా లెక్కల అధికారిక ధృవీకరణ పెండింగ్‌లో ఉంది.',
    },
  },
  languages: {
    active: ['te', 'en'],
    futurePlanned: ['Local tribal languages (pending community consultation)'],
  },
  dataSource: 'fallback_unverified_placeholder',
  verification: {
    status: 'pending_verification',
    isDevelopmentSample: true,
    note: 'Database document not yet seeded or DB unavailable. Verify against lgdirectory.gov.in and egramswaraj.gov.in.',
    lastCheckedAt: null,
  },
};

/**
 * GET /api/v1/public/panchayat
 * Reads the live `panchayats` collection when connected and seeded.
 * Falls back safely to clearly labeled placeholder data otherwise.
 */
router.get('/panchayat', async (_req, res) => {
  const dbStatus = getDatabaseStatus();

  if (dbStatus.ready) {
    const doc = await Panchayat.findOne({ slug: 'salugu' }).select('-__v').lean();
    if (doc) {
      return sendSuccess(res, {
        id: doc._id,
        slug: doc.slug,
        name: doc.name,
        tagline: doc.tagline,
        secondaryTagline: doc.secondaryTagline,
        isIndependentInitiative: doc.isIndependentInitiative,
        officialGovtAffiliation: doc.officialGovtAffiliation,
        disclaimer: FALLBACK_PANCHAYAT_PROFILE.disclaimer,
        location: {
          mandal: doc.mandal,
          district: doc.district,
          state: doc.state,
          country: { en: 'India', te: 'భారతదేశం' },
          pincode: doc.pincode,
        },
        preliminaryIdentifiers: {
          gpLgdCode: doc.lgdCode,
          candidateGpLgdCodeNote: doc.lgdCode
            ? null
            : 'Verify on lgdirectory.gov.in before publishing.',
          declaredWardCount: doc.declaredWardCount,
          candidateWardCountNote: doc.declaredWardCount
            ? null
            : 'Initial planning assumes 18 wards; pending official MPDO/SEC confirmation.',
        },
        demographics: doc.demographics,
        languages: FALLBACK_PANCHAYAT_PROFILE.languages,
        dataSource: 'mongodb',
        verification: {
          status: doc.verification?.status || 'pending_verification',
          isDevelopmentSample: doc.verification?.status === 'development_sample',
          note:
            doc.verification?.reviewNotes ||
            'All preliminary administrative fields require official verification.',
          lastCheckedAt: doc.verification?.lastVerifiedDate || null,
        },
      });
    }
  }

  return sendSuccess(res, FALLBACK_PANCHAYAT_PROFILE);
});

/**
 * GET /api/v1/public/verification-summary
 * Real database counts grouped by verification status (never fabricated).
 */
router.get('/verification-summary', async (_req, res) => {
  const dbStatus = getDatabaseStatus();
  if (!dbStatus.ready) {
    return sendSuccess(res, {
      dataSource: 'database_unavailable',
      counts: null,
    });
  }

  const models = [
    ['panchayats', Panchayat],
    ['wards', Ward],
    ['representatives', Representative],
    ['schemes', Scheme],
    ['legalArticles', LegalArticle],
    ['developmentProjects', DevelopmentProject],
    ['announcements', Announcement],
  ];

  const entries = await Promise.all(
    models.map(async ([key, Model]) => {
      const rows = await Model.aggregate([
        { $group: { _id: '$verification.status', count: { $sum: 1 } } },
      ]);
      const byStatus = rows.reduce((acc, row) => {
        acc[row._id || 'pending_verification'] = row.count;
        return acc;
      }, {});
      const total = rows.reduce((sum, row) => sum + row.count, 0);
      return [key, { total, byStatus }];
    })
  );

  return sendSuccess(res, {
    dataSource: 'mongodb',
    database: dbStatus.database,
    counts: Object.fromEntries(entries),
    generatedAt: new Date().toISOString(),
  });
});

/**
 * GET /api/v1/public/settings
 * Exposes ONLY settings explicitly flagged `isPublic: true`.
 */
router.get('/settings', async (_req, res) => {
  const dbStatus = getDatabaseStatus();
  if (!dbStatus.ready) {
    return sendSuccess(res, { dataSource: 'database_unavailable', settings: {} });
  }

  const gp = await Panchayat.findOne({ slug: 'salugu' }).select('_id').lean();
  if (!gp) {
    return sendSuccess(res, { dataSource: 'mongodb', settings: {} });
  }

  const rows = await Setting.find({ panchayatId: gp._id, isPublic: true })
    .select('key value -_id')
    .lean();

  const settings = rows.reduce((acc, row) => {
    acc[row.key] = row.value;
    return acc;
  }, {});

  return sendSuccess(res, { dataSource: 'mongodb', settings });
});

/**
 * GET /api/v1/public/announcements
 * Safe paginated public notices/news/emergency alerts. Never leaks reviewerId/publishedBy.
 */
router.get('/announcements', validate({ query: announcementsQuerySchema }), async (req, res) => {
  const dbStatus = getDatabaseStatus();
  const q = req.validated.query;
  const { page, limit, skip } = parsePagination(q, ['createdAt'], '-createdAt');

  if (!dbStatus.ready) {
    return sendSuccess(res, [], 200, {
      ...buildPaginationMeta(page, limit, 0),
      dataSource: 'database_unavailable',
    });
  }

  const filter = {
    'verification.status':
      q.includeSamples === 'true' ? { $in: ['verified', 'development_sample'] } : 'verified',
  };
  if (q.type) filter.type = q.type;

  const [items, total] = await Promise.all([
    Announcement.find(filter)
      .select(
        'type title body isPinned expiresAt wardId verification.status verification.sourceTitle verification.sourceUrl verification.lastVerifiedDate createdAt'
      )
      .sort({ isPinned: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Announcement.countDocuments(filter),
  ]);

  return sendSuccess(res, items, 200, {
    ...buildPaginationMeta(page, limit, total),
    dataSource: 'mongodb',
  });
});

export default router;
