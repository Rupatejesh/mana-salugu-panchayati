import {
  Announcement,
  CitizenService,
  CommunityResource,
  DevelopmentProject,
  GeographicFeature,
  GramSabhaMeeting,
  HeritageArticle,
  LegalArticle,
  Resolution,
  Scheme,
} from '../../models/index.js';
import {
  escapeRegex,
  expandSearchTerms,
  normalizeQuery,
  scoreTextMatch,
} from './bilingualAliases.js';

export const SEARCH_CATEGORIES = [
  'legal',
  'schemes',
  'services',
  'community',
  'heritage',
  'development',
  'governance',
  'gis',
  'announcements',
];

/**
 * Unified Bilingual Public Search Engine (Phase 16).
 *
 * STRICT PRIVACY & ELIGIBILITY GUARANTEE:
 * - Queries ONLY published, public, non-sensitive, non-restricted, non-withdrawn collections.
 * - NEVER touches Grievances, Users, AuditLogs, Notifications, Drafts, or Financial Private Notes.
 */
export async function runGlobalSearch({ q, category, page = 1, limit = 15 }) {
  const normalized = normalizeQuery(q);
  if (normalized.length < 2) {
    return {
      items: [],
      meta: { query: normalized, page, limit, total: 0, totalPages: 0 },
    };
  }

  const terms = expandSearchTerms(normalized);
  const regexList = terms.map((t) => new RegExp(escapeRegex(t), 'i'));
  const want = (c) => !category || category === c;
  const results = [];

  const pushItem = (item) => {
    const score = scoreTextMatch(
      item.title.en,
      item.title.te,
      item.summary.en,
      item.summary.te,
      terms,
      normalized
    );
    if (score > 0) results.push({ ...item, relevance: score });
  };

  const tasks = [];

  if (want('legal')) {
    tasks.push(
      LegalArticle.find({
        editorialStatus: 'published',
        $or: [
          { 'title.en': { $in: regexList } },
          { 'title.te': { $in: regexList } },
          { 'summary.en': { $in: regexList } },
          { 'summary.te': { $in: regexList } },
        ],
      })
        .select('slug title summary verification.status')
        .limit(15)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `legal-${d._id}`,
              category: 'legal',
              title: { en: d.title?.en || '', te: d.title?.te || '' },
              summary: { en: d.summary?.en || '', te: d.summary?.te || '' },
              url: `/rights/${d.slug}`,
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        )
    );
  }

  if (want('schemes')) {
    tasks.push(
      Scheme.find({
        editorialStatus: 'published',
        $or: [
          { 'name.en': { $in: regexList } },
          { 'name.te': { $in: regexList } },
          { 'description.en': { $in: regexList } },
          { 'description.te': { $in: regexList } },
        ],
      })
        .select('slug name description verification.status officialApplyUrl')
        .limit(18)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `scheme-${d._id}`,
              category: 'schemes',
              title: { en: d.name?.en || '', te: d.name?.te || '' },
              summary: { en: d.description?.en || '', te: d.description?.te || '' },
              url: `/schemes/${d.slug}`,
              sourceUrl: d.officialApplyUrl || '',
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        )
    );
  }

  if (want('services')) {
    tasks.push(
      CitizenService.find({
        editorialStatus: 'published',
        $or: [
          { 'name.en': { $in: regexList } },
          { 'name.te': { $in: regexList } },
          { 'description.en': { $in: regexList } },
        ],
      })
        .select('slug name description portalUrl verification.status')
        .limit(15)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `service-${d._id}`,
              category: 'services',
              title: { en: d.name?.en || '', te: d.name?.te || '' },
              summary: { en: d.description?.en || '', te: d.description?.te || '' },
              url: '/schemes',
              sourceUrl: d.portalUrl || '',
              verificationStatus: d.verification?.status || 'verified',
            })
          )
        )
    );
  }

  if (want('community')) {
    tasks.push(
      CommunityResource.find({
        editorialStatus: 'published',
        $or: [
          { 'title.en': { $in: regexList } },
          { 'title.te': { $in: regexList } },
          { 'summary.en': { $in: regexList } },
          { 'summary.te': { $in: regexList } },
        ],
      })
        .select('slug domain title summary officialUrl verification.status')
        .limit(21)
        .lean()
        .then((docs) => {
          const domainRoute = {
            education: '/education',
            youth: '/youth',
            agriculture: '/agriculture',
            livelihoods: '/livelihoods',
            health: '/health',
            women_empowerment: '/women-empowerment',
            child_welfare: '/child-welfare',
          };
          docs.forEach((d) =>
            pushItem({
              id: `community-${d._id}`,
              category: 'community',
              title: { en: d.title?.en || '', te: d.title?.te || '' },
              summary: { en: d.summary?.en || '', te: d.summary?.te || '' },
              url: domainRoute[d.domain] || '/education',
              sourceUrl: d.officialUrl || '',
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          );
        })
    );
  }

  if (want('heritage')) {
    tasks.push(
      HeritageArticle.find({
        editorialStatus: 'published',
        isRestricted: false,
        withdrawalRequested: false,
        culturalConsentStatus: { $nin: ['restricted', 'withdrawn'] },
        $or: [
          { 'title.en': { $in: regexList } },
          { 'title.te': { $in: regexList } },
          { 'summary.en': { $in: regexList } },
          { 'summary.te': { $in: regexList } },
        ],
      })
        .select('slug title summary scopeLevel verification.status')
        .limit(15)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `heritage-${d._id}`,
              category: 'heritage',
              title: { en: d.title?.en || '', te: d.title?.te || '' },
              summary: { en: d.summary?.en || '', te: d.summary?.te || '' },
              url: `/heritage/${d.slug}`,
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        )
    );
  }

  if (want('development')) {
    tasks.push(
      DevelopmentProject.find({
        editorialStatus: 'published',
        $or: [{ 'title.en': { $in: regexList } }, { 'title.te': { $in: regexList } }],
      })
        .select('slug title description verification.status')
        .limit(10)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `dev-${d._id}`,
              category: 'development',
              title: { en: d.title?.en || '', te: d.title?.te || '' },
              summary: { en: d.description?.en || '', te: d.description?.te || '' },
              url: `/development/${d.slug}`,
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        )
    );
  }

  if (want('governance')) {
    tasks.push(
      GramSabhaMeeting.find({
        editorialStatus: 'published',
        $or: [{ 'title.en': { $in: regexList } }, { 'title.te': { $in: regexList } }],
      })
        .select('title verification.status')
        .limit(10)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `gs-${d._id}`,
              category: 'governance',
              title: { en: d.title?.en || '', te: d.title?.te || '' },
              summary: { en: 'Published Gram Sabha meeting notice.', te: 'ప్రచురించిన గ్రామ సభ నోటీసు.' },
              url: '/gram-sabha',
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        ),
      Resolution.find({
        editorialStatus: 'published',
        $or: [{ 'title.en': { $in: regexList } }, { 'title.te': { $in: regexList } }],
      })
        .select('title verification.status')
        .limit(10)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `res-${d._id}`,
              category: 'governance',
              title: { en: d.title?.en || '', te: d.title?.te || '' },
              summary: { en: 'Published Gram Sabha resolution.', te: 'ప్రచురించిన గ్రామ సభ తీర్మానం.' },
              url: '/gram-sabha',
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        )
    );
  }

  if (want('gis')) {
    tasks.push(
      GeographicFeature.find({
        editorialStatus: 'published',
        publicVisibility: true,
        isSensitive: false,
        $or: [{ 'name.en': { $in: regexList } }, { 'name.te': { $in: regexList } }],
      })
        .select('slug name description sourceReference verification.status')
        .limit(10)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `gis-${d._id}`,
              category: 'gis',
              title: { en: d.name?.en || '', te: d.name?.te || '' },
              summary: {
                en: d.description?.en || d.sourceReference || '',
                te: d.description?.te || '',
              },
              url: '/map',
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        )
    );
  }

  if (want('announcements')) {
    tasks.push(
      Announcement.find({
        status: 'published',
        $or: [{ 'title.en': { $in: regexList } }, { 'title.te': { $in: regexList } }],
      })
        .select('title body verification.status')
        .limit(10)
        .lean()
        .then((docs) =>
          docs.forEach((d) =>
            pushItem({
              id: `ann-${d._id}`,
              category: 'announcements',
              title: { en: d.title?.en || '', te: d.title?.te || '' },
              summary: { en: d.body?.en || '', te: d.body?.te || '' },
              url: '/',
              verificationStatus: d.verification?.status || 'pending_verification',
            })
          )
        )
    );
  }

  await Promise.all(tasks);

  results.sort((a, b) => b.relevance - a.relevance);
  const total = results.length;
  const start = (page - 1) * limit;
  const paged = results.slice(start, start + limit);

  return {
    items: paged,
    meta: {
      query: normalized,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      engine: 'mongodb_indexed_bilingual_fallback',
    },
  };
}
