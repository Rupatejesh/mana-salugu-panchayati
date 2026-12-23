import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  FileCheck2,
  Landmark,
  PhoneCall,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trees,
  Users,
} from 'lucide-react';
import {
  fetchConstitutionIndex,
  fetchLegalArticles,
  fetchLegalSources,
  fetchRightsAssistance,
} from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';

const CATEGORIES = [
  'all',
  'constitutional_safeguards',
  'land_protection',
  'forest_rights',
  'gram_sabha_powers',
  'self_governance',
  'social_justice',
  'transparency_rti',
  'education_employment',
  'legal_aid',
];

const QUICK_SPOTLIGHTS = [
  {
    slug: 'ap-ltr-1959-1970-awareness',
    icon: ShieldAlert,
    labelKey: 'rights.spotlights.ltr',
    descKey: 'rights.spotlights.ltrDesc',
    tone: 'border-terracotta-600/35 bg-terracotta-100/50 text-terracotta-700',
  },
  {
    slug: 'pesa-act-1996-gram-sabha',
    icon: Users,
    labelKey: 'rights.spotlights.pesa',
    descKey: 'rights.spotlights.pesaDesc',
    tone: 'border-forest-700/30 bg-forest-100/60 text-forest-900',
  },
  {
    slug: 'fra-act-2006-forest-rights',
    icon: Trees,
    labelKey: 'rights.spotlights.fra',
    descKey: 'rights.spotlights.fraDesc',
    tone: 'border-status-verified/30 bg-forest-100/40 text-status-verified',
  },
  {
    slug: 'legal-services-act-1987',
    icon: PhoneCall,
    labelKey: 'rights.spotlights.aid',
    descKey: 'rights.spotlights.aidDesc',
    tone: 'border-status-info/30 bg-ivory-50 text-status-info',
  },
];

function VerificationBadge({ status, t }) {
  const isVerified = status === 'verified';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        isVerified
          ? 'bg-forest-100 text-status-verified border border-status-verified/30'
          : 'bg-gold-100/80 text-ink-900 border border-status-pending/40'
      }`}
    >
      {isVerified ? (
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{isVerified ? t('rights.statusVerified') : t('rights.statusPending')}</span>
    </span>
  );
}

export function RightsCentrePage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';

  const [tab, setTab] = useState('library');
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState('');
  const [selectedIssue, setSelectedIssue] = useState('');

  const {
    data: articlesResp,
    isLoading: articlesLoading,
    isError: articlesErr,
  } = useQuery({
    queryKey: ['legal-articles', appliedQuery, category],
    queryFn: () =>
      fetchLegalArticles({
        limit: 50,
        ...(appliedQuery ? { q: appliedQuery } : {}),
        ...(category !== 'all' ? { category } : {}),
      }),
    staleTime: 60000,
  });

  const { data: constitutionIndex = [] } = useQuery({
    queryKey: ['legal-constitution'],
    queryFn: fetchConstitutionIndex,
    staleTime: 60000,
    enabled: tab === 'constitution',
  });

  const { data: assistanceList = [] } = useQuery({
    queryKey: ['legal-assistance', selectedIssue],
    queryFn: () => fetchRightsAssistance(selectedIssue || undefined),
    staleTime: 60000,
    enabled: tab === 'assistance',
  });

  const { data: sourcesList = [] } = useQuery({
    queryKey: ['legal-sources'],
    queryFn: fetchLegalSources,
    staleTime: 60000,
    enabled: tab === 'sources',
  });

  const articles = articlesResp?.data || [];
  const activeConstItem =
    constitutionIndex.find((c) => c.article === selectedArticle) || constitutionIndex[0] || null;

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(searchInput.trim());
  };

  return (
    <div>
      <PageHeader title={t('rights.title')} subtitle={t('rights.subtitle')} />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {/* Mandatory Educational Disclaimer Banner */}
        <div
          role="note"
          className="flex flex-col gap-3 rounded-2xl border border-status-pending/40 bg-gold-100/50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-900">
            <Scale className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-700" aria-hidden="true" />
            <span>{t('rights.disclaimer')}</span>
          </div>
          <a
            href="tel:15100"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-bold text-ivory-50 transition hover:bg-forest-800"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('rights.helplineCta')}</span>
          </a>
        </div>

        {/* Dedicated Quick Spotlights */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_SPOTLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                to={`/rights/${item.slug}`}
                className={`group rounded-2xl border p-4 transition hover:shadow-card ${item.tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <h2 className="mt-3 text-sm font-extrabold leading-snug">{t(item.labelKey)}</h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-700">{t(item.descKey)}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold">
                  {t('rights.readGuide')}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>

        {/* Accessible 4-Tab Bar */}
        <div
          role="tablist"
          aria-label={t('rights.title')}
          className="flex flex-wrap gap-2 border-b border-sand-200 pb-3"
        >
          {[
            { id: 'library', label: t('rights.tabs.library'), icon: BookOpen },
            { id: 'constitution', label: t('rights.tabs.constitution'), icon: Landmark },
            { id: 'assistance', label: t('rights.tabs.assistance'), icon: Compass },
            { id: 'sources', label: t('rights.tabs.sources'), icon: FileCheck2 },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-forest-900 text-ivory-50'
                    : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: SEARCHABLE LEGAL LIBRARY */}
        {tab === 'library' && (
          <div className="space-y-6">
            <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-ink-500"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t('rights.searchPlaceholder')}
                  aria-label={t('rights.searchPlaceholder')}
                  className="w-full rounded-xl border border-sand-200 bg-surface py-2.5 pr-4 pl-10 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-800"
              >
                {t('rights.searchBtn')}
              </button>
              {appliedQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setAppliedQuery('');
                  }}
                  className="rounded-xl border border-sand-200 bg-surface px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-sand-100"
                >
                  {t('rights.clearBtn')}
                </button>
              )}
            </form>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-2" aria-label={t('rights.categoryFilterLabel')}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-terracotta-600 text-white'
                      : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                  }`}
                >
                  {t(`rights.categories.${cat}`)}
                </button>
              ))}
            </div>

            {articlesLoading && (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-44 animate-pulse rounded-2xl border border-sand-200 bg-surface"
                  />
                ))}
              </div>
            )}

            {articlesErr && (
              <p
                role="alert"
                className="rounded-xl border border-status-danger/30 bg-terracotta-100 p-4 text-sm text-status-danger"
              >
                {t('rights.loadError')}
              </p>
            )}

            {!articlesLoading && !articlesErr && articles.length === 0 && (
              <div className="rounded-2xl border border-sand-200 bg-surface p-8 text-center">
                <p className="text-sm font-medium text-ink-700">{t('rights.emptyResults')}</p>
              </div>
            )}

            {!articlesLoading && articles.length > 0 && (
              <div className="grid gap-5 md:grid-cols-2">
                {articles.map((art) => (
                  <article
                    key={art.id}
                    className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-6 shadow-card transition hover:border-forest-700/40"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-xs font-semibold text-ink-700">
                          {t(`rights.categories.${art.category}`, art.category)}
                        </span>
                        <VerificationBadge status={art.verification?.status} t={t} />
                      </div>
                      <h3 className="mt-3 text-lg font-extrabold leading-snug text-forest-900">
                        <Link to={`/rights/${art.slug}`} className="hover:underline">
                          {isTe ? art.title?.te || art.title?.en : art.title?.en}
                        </Link>
                      </h3>
                      <p className="mt-1 font-mono text-xs text-ink-600">{art.statutoryRef}</p>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-700">
                        {isTe
                          ? art.simpleExplanation?.te || art.simpleExplanation?.en
                          : art.simpleExplanation?.en}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 pt-4">
                      <span className="text-xs text-ink-500">
                        {art.sources?.length || 0} {t('rights.primarySourcesCount')}
                      </span>
                      <Link
                        to={`/rights/${art.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-900 hover:text-terracotta-700"
                      >
                        <span>{t('rights.readFull')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INTERACTIVE CONSTITUTIONAL EXPLORER & COMPARISONS */}
        {tab === 'constitution' && (
          <div className="space-y-8">
            <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-forest-900">
                {t('rights.constitution.explorerTitle')}
              </h2>
              <p className="mt-1 text-sm text-ink-600">{t('rights.constitution.explorerDesc')}</p>

              <div className="mt-5 flex flex-wrap gap-2">
                {constitutionIndex.map((item) => {
                  const isActive = activeConstItem?.article === item.article;
                  return (
                    <button
                      key={item.article}
                      type="button"
                      onClick={() => setSelectedArticle(item.article)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                        isActive
                          ? 'bg-forest-900 text-ivory-50'
                          : 'border border-sand-200 bg-ivory-50 text-forest-900 hover:bg-forest-100'
                      }`}
                    >
                      {item.article}
                    </button>
                  );
                })}
              </div>

              {activeConstItem && (
                <div className="mt-6 space-y-3 rounded-xl border border-forest-700/20 bg-ivory-50 p-5">
                  <h3 className="text-base font-extrabold text-forest-900">
                    {activeConstItem.article}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {activeConstItem.articles.map((linked) => (
                      <Link
                        key={linked.slug}
                        to={`/rights/${linked.slug}`}
                        className="rounded-xl border border-sand-200 bg-surface p-4 transition hover:border-forest-700"
                      >
                        <p className="text-sm font-bold text-forest-900">
                          {isTe ? linked.title?.te || linked.title?.en : linked.title?.en}
                        </p>
                        <p className="mt-1 font-mono text-xs text-ink-600">{linked.statutoryRef}</p>
                        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-terracotta-700">
                          {t('rights.readFull')}
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Key Distinction Tables: 5th vs 6th Schedule & Gram Sabha vs Gram Panchayat */}
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
                <h3 className="text-base font-extrabold text-forest-900">
                  {t('rights.comparisons.scheduleTitle')}
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-sand-200 text-ink-600">
                        <th className="py-2 pr-3 font-bold">{t('rights.comparisons.aspect')}</th>
                        <th className="py-2 pr-3 font-bold">{t('rights.comparisons.fifth')}</th>
                        <th className="py-2 font-bold">{t('rights.comparisons.sixth')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-200 text-ink-800">
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">
                          {t('rights.comparisons.states')}
                        </td>
                        <td className="py-2.5 pr-3">{t('rights.comparisons.fifthStates')}</td>
                        <td className="py-2.5">{t('rights.comparisons.sixthStates')}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">
                          {t('rights.comparisons.mechanism')}
                        </td>
                        <td className="py-2.5 pr-3">{t('rights.comparisons.fifthMech')}</td>
                        <td className="py-2.5">{t('rights.comparisons.sixthMech')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
                <h3 className="text-base font-extrabold text-forest-900">
                  {t('rights.comparisons.gsTitle')}
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-sand-200 text-ink-600">
                        <th className="py-2 pr-3 font-bold">{t('rights.comparisons.aspect')}</th>
                        <th className="py-2 pr-3 font-bold">{t('rights.comparisons.gs')}</th>
                        <th className="py-2 font-bold">{t('rights.comparisons.gp')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-200 text-ink-800">
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">
                          {t('rights.comparisons.members')}
                        </td>
                        <td className="py-2.5 pr-3">{t('rights.comparisons.gsMembers')}</td>
                        <td className="py-2.5">{t('rights.comparisons.gpMembers')}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold">
                          {t('rights.comparisons.role')}
                        </td>
                        <td className="py-2.5 pr-3">{t('rights.comparisons.gsRole')}</td>
                        <td className="py-2.5">{t('rights.comparisons.gpRole')}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CITIZEN RIGHTS ASSISTANCE GUIDE */}
        {tab === 'assistance' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-forest-900">
                {t('rights.assistance.title')}
              </h2>
              <p className="mt-1 text-sm text-ink-600">{t('rights.assistance.subtitle')}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  '',
                  'land_transfer',
                  'forest_claim',
                  'gram_sabha',
                  'atrocity_safety',
                  'public_records',
                  'wage_employment',
                  'school_education',
                  'free_legal_aid',
                  'land_acquisition',
                ].map((code) => (
                  <button
                    key={code || 'all'}
                    type="button"
                    onClick={() => setSelectedIssue(code)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedIssue === code
                        ? 'bg-forest-900 text-ivory-50'
                        : 'border border-sand-200 bg-ivory-50 text-ink-700 hover:bg-sand-100'
                    }`}
                  >
                    {t(`rights.assistance.issues.${code || 'all'}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {assistanceList.map((item) => (
                <div
                  key={item.issue}
                  className="space-y-3 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
                >
                  <h3 className="text-base font-extrabold text-forest-900">
                    {isTe ? item.title?.te || item.title?.en : item.title?.en}
                  </h3>
                  <dl className="space-y-2.5 text-xs leading-relaxed">
                    <div>
                      <dt className="font-bold text-ink-600">{t('rights.assistance.lawLabel')}</dt>
                      <dd className="text-ink-900">
                        {isTe ? item.relevantLaw?.te || item.relevantLaw?.en : item.relevantLaw?.en}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink-600">
                        {t('rights.assistance.authorityLabel')}
                      </dt>
                      <dd className="text-ink-900">
                        {isTe ? item.authority?.te || item.authority?.en : item.authority?.en}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-ink-600">{t('rights.assistance.docsLabel')}</dt>
                      <dd className="text-ink-900">
                        <ul className="mt-1 list-disc pl-4 space-y-0.5">
                          {(isTe ? item.documents?.te : item.documents?.en)?.map((doc) => (
                            <li key={doc}>{doc}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                    <div>
                      <dt className="font-bold text-status-verified">
                        {t('rights.assistance.aidLabel')}
                      </dt>
                      <dd className="text-ink-900">{item.freeLegalAid}</dd>
                    </div>
                  </dl>
                  <p className="rounded-lg border border-sand-200 bg-ivory-50 p-3 text-xs text-ink-700">
                    {isTe
                      ? item.officialComplaintNote?.te || item.officialComplaintNote?.en
                      : item.officialComplaintNote?.en}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      to={`/rights/${item.articleSlug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                    >
                      <span>{t('rights.readFull')}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/grievances"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-ink-600 hover:text-forest-900"
                    >
                      <span>{t('rights.assistance.internalGrievanceLink')}</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: VERIFIED PRIMARY SOURCES REGISTRY */}
        {tab === 'sources' && (
          <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-lg font-extrabold text-forest-900">{t('rights.sources.title')}</h2>
            <p className="mt-1 text-sm text-ink-600">{t('rights.sources.subtitle')}</p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-sand-200 text-ink-600">
                    <th className="py-2.5 pr-4 font-bold">{t('rights.sources.colTitle')}</th>
                    <th className="py-2.5 pr-4 font-bold">{t('rights.sources.colAct')}</th>
                    <th className="py-2.5 pr-4 font-bold">{t('rights.sources.colJurisdiction')}</th>
                    <th className="py-2.5 pr-4 font-bold">{t('rights.sources.colStatus')}</th>
                    <th className="py-2.5 font-bold">{t('rights.sources.colLink')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-200">
                  {sourcesList.map((src) => (
                    <tr key={src.id} className="align-top">
                      <td className="py-3 pr-4">
                        <p className="font-bold text-forest-900">{src.title}</p>
                        <p className="mt-0.5 text-ink-600">{src.publisher}</p>
                      </td>
                      <td className="py-3 pr-4 font-mono text-ink-700">
                        {src.actNumber || src.year || '—'}
                      </td>
                      <td className="py-3 pr-4 text-ink-700">{src.jurisdiction}</td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 font-semibold ${
                            src.sourceStatus === 'verified_primary'
                              ? 'bg-forest-100 text-status-verified'
                              : 'bg-gold-100 text-ink-900'
                          }`}
                        >
                          {src.sourceStatus === 'verified_primary'
                            ? t('rights.sources.verifiedPrimary')
                            : t('rights.statusPending')}
                        </span>
                      </td>
                      <td className="py-3">
                        <a
                          href={src.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-forest-900 hover:text-terracotta-700"
                        >
                          <span>{t('rights.sources.openOfficial')}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
