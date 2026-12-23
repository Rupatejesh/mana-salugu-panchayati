import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Building2,
  CheckSquare,
  Compass,
  ExternalLink,
  FileCheck2,
  Info,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  checkAdvisoryEligibility,
  fetchCitizenServices,
  fetchSchemeCategories,
  fetchSchemes,
} from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';

const ELIGIBILITY_TAGS = [
  'st',
  'student',
  'farmer',
  'woman',
  'youth',
  'senior',
  'disability',
  'forest_dweller',
  'artisan',
  'household',
  'child',
];

function StatusBadges({ scheme, t }) {
  const op = scheme.operationalStatus || 'unknown';
  const ver = scheme.verification?.status === 'verified';
  return (
    <div className="flex flex-wrap gap-1.5">
      <span
        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
          op === 'active'
            ? 'bg-forest-100 text-status-verified'
            : op === 'closed' || op === 'expired'
              ? 'bg-terracotta-100 text-status-danger'
              : 'bg-sand-100 text-ink-700'
        }`}
      >
        {t(`schemes.operational.${op}`, op)}
      </span>
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
          ver ? 'bg-forest-100 text-status-verified' : 'bg-gold-100/80 text-ink-900'
        }`}
      >
        {ver ? (
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
        ) : (
          <FileCheck2 className="h-3 w-3" aria-hidden="true" />
        )}
        <span>{ver ? t('badges.verified') : t('badges.pending_verification')}</span>
      </span>
    </div>
  );
}

export function SchemesDirectoryPage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');

  const [tab, setTab] = useState('schemes');
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [opStatus, setOpStatus] = useState('');
  const [serviceQuery, setServiceQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState(['st']);
  const [eligResult, setEligResult] = useState(null);
  const [eligLoading, setEligLoading] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['scheme-categories'],
    queryFn: fetchSchemeCategories,
    staleTime: 60000,
  });

  const { data: schemesResp, isLoading: schemesLoading } = useQuery({
    queryKey: ['schemes-list', appliedQuery, category, opStatus],
    queryFn: () =>
      fetchSchemes({
        limit: 24,
        ...(appliedQuery ? { q: appliedQuery } : {}),
        ...(category !== 'all' ? { category } : {}),
        ...(opStatus ? { status: opStatus } : {}),
      }),
    staleTime: 60000,
  });

  const { data: services = [] } = useQuery({
    queryKey: ['citizen-services', serviceQuery],
    queryFn: () => fetchCitizenServices(serviceQuery ? { q: serviceQuery } : {}),
    staleTime: 60000,
    enabled: tab === 'services',
  });

  const schemes = schemesResp?.data || [];

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(searchInput.trim());
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
    );
  };

  const runEligibility = async () => {
    if (selectedTags.length === 0) return;
    setEligLoading(true);
    try {
      const res = await checkAdvisoryEligibility(selectedTags);
      setEligResult(res);
    } finally {
      setEligLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title={t('schemes.title')} subtitle={t('schemes.subtitle')} />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <p
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-status-info/30 bg-forest-100/60 p-4 text-xs leading-relaxed text-ink-800"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-status-info" aria-hidden="true" />
          <span>{t('schemes.disclaimer')}</span>
        </p>

        {/* Accessible 3-Tab Switcher */}
        <div
          role="tablist"
          aria-label={t('schemes.title')}
          className="flex flex-wrap gap-2 border-b border-sand-200 pb-3"
        >
          {[
            { id: 'schemes', label: t('schemes.tabs.directory'), icon: Compass },
            { id: 'eligibility', label: t('schemes.tabs.eligibility'), icon: Sparkles },
            { id: 'services', label: t('schemes.tabs.services'), icon: Building2 },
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
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold ${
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

        {/* TAB 1: SCHEMES DIRECTORY */}
        {tab === 'schemes' && (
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
                  placeholder={t('schemes.searchPlaceholder')}
                  aria-label={t('schemes.searchPlaceholder')}
                  className="w-full rounded-xl border border-sand-200 bg-surface py-2.5 pr-4 pl-10 text-sm text-ink-900 focus:border-forest-700 focus:outline-none"
                />
              </div>
              <select
                aria-label={t('schemes.statusFilterLabel')}
                value={opStatus}
                onChange={(e) => setOpStatus(e.target.value)}
                className="rounded-xl border border-sand-200 bg-surface px-3.5 py-2.5 text-sm text-ink-800"
              >
                <option value="">{t('schemes.operational.all')}</option>
                <option value="active">{t('schemes.operational.active')}</option>
                <option value="unknown">{t('schemes.operational.unknown')}</option>
                <option value="closed">{t('schemes.operational.closed')}</option>
                <option value="expired">{t('schemes.operational.expired')}</option>
              </select>
              <Button type="submit">{t('schemes.searchBtn')}</Button>
            </form>

            {/* 18 Category Filter Chips */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategory('all')}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  category === 'all'
                    ? 'bg-terracotta-600 text-white'
                    : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                }`}
              >
                {t('schemes.allCategories')}
              </button>
              {categories.map((c) => (
                <button
                  key={c.category}
                  type="button"
                  onClick={() => setCategory(c.category)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    category === c.category
                      ? 'bg-terracotta-600 text-white'
                      : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                  }`}
                >
                  {t(`schemes.categories.${c.category}`, c.category)} ({c.count})
                </button>
              ))}
            </div>

            {schemesLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-44 animate-pulse rounded-2xl border border-sand-200 bg-surface"
                  />
                ))}
              </div>
            ) : schemes.length === 0 ? (
              <p className="rounded-2xl border border-sand-200 bg-surface p-8 text-center text-sm text-ink-600">
                {t('schemes.emptyResults')}
              </p>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {schemes.map((s) => (
                  <article
                    key={s.id}
                    className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-5 shadow-card"
                  >
                    <div>
                      <StatusBadges scheme={s} t={t} />
                      <h2 className="mt-3 text-base font-extrabold leading-snug text-forest-900">
                        <Link to={`/schemes/${s.slug}`} className="hover:underline">
                          {pick(s.title)}
                        </Link>
                      </h2>
                      <p className="mt-1 text-xs font-medium text-ink-500">{s.department}</p>
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-ink-700">
                        {pick(s.objective)}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-sand-200 pt-3">
                      <span className="text-[11px] font-semibold text-ink-600">
                        {t(`schemes.categories.${s.category}`, s.category)}
                      </span>
                      <Link
                        to={`/schemes/${s.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                      >
                        <span>{t('schemes.viewDetails')}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ADVISORY ELIGIBILITY ASSISTANT (ZERO PII STORED) */}
        {tab === 'eligibility' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card space-y-4">
              <h2 className="text-lg font-extrabold text-forest-900">
                {t('schemes.eligibility.heading')}
              </h2>
              <p className="text-xs leading-relaxed text-ink-700">
                {t('schemes.eligibility.privacyNote')}
              </p>

              <div className="flex flex-wrap gap-2">
                {ELIGIBILITY_TAGS.map((tag) => {
                  const selected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleTag(tag)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                        selected
                          ? 'bg-forest-900 text-ivory-50'
                          : 'border border-sand-200 bg-ivory-50 text-ink-700 hover:bg-sand-100'
                      }`}
                    >
                      <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t(`schemes.eligibility.tags.${tag}`, tag)}</span>
                    </button>
                  );
                })}
              </div>

              <Button
                onClick={runEligibility}
                loading={eligLoading}
                disabled={selectedTags.length === 0}
                variant="terracotta"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{t('schemes.eligibility.findBtn')}</span>
              </Button>
            </div>

            {eligResult && (
              <div className="space-y-4">
                <p className="rounded-xl border border-status-pending/40 bg-gold-100/50 p-3.5 text-xs font-medium text-ink-900">
                  {t('schemes.eligibility.advisoryBanner')} ({eligResult.matchedCount})
                </p>
                <div className="grid gap-4 md:grid-cols-2">
                  {eligResult.schemes.map((s) => (
                    <Link
                      key={s.id}
                      to={`/schemes/${s.slug}`}
                      className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-card hover:border-forest-700"
                    >
                      <StatusBadges scheme={s} t={t} />
                      <h3 className="mt-2.5 text-sm font-extrabold text-forest-900">
                        {pick(s.title)}
                      </h3>
                      <p className="mt-1 text-xs text-ink-600">{pick(s.objective)}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DIGITAL CITIZEN SERVICES DIRECTORY */}
        {tab === 'services' && (
          <div className="space-y-6">
            <div className="relative max-w-md">
              <Search
                className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-ink-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={serviceQuery}
                onChange={(e) => setServiceQuery(e.target.value)}
                placeholder={t('schemes.services.searchPlaceholder')}
                aria-label={t('schemes.services.searchPlaceholder')}
                className="w-full rounded-xl border border-sand-200 bg-surface py-2.5 pr-4 pl-10 text-sm focus:border-forest-700 focus:outline-none"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => (
                <article
                  key={svc.id}
                  className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-5 shadow-card"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-semibold text-ink-700">
                        {t(`schemes.services.categories.${svc.category}`, svc.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-forest-100 px-2 py-0.5 text-[11px] font-semibold text-status-verified">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        <span>{t('badges.verified')}</span>
                      </span>
                    </div>
                    <h2 className="text-base font-extrabold text-forest-900">{pick(svc.title)}</h2>
                    <p className="text-xs leading-relaxed text-ink-700">{pick(svc.description)}</p>
                    {svc.requiredDocs?.length > 0 && (
                      <ul className="list-disc pl-4 text-xs text-ink-600">
                        {svc.requiredDocs.map((d, i) => (
                          <li key={i}>{pick(d)}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 pt-3">
                    {svc.helpline ? (
                      <a
                        href={`tel:${svc.helpline}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-status-verified"
                      >
                        <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{svc.helpline}</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-ink-500">{svc.channels?.join(' · ')}</span>
                    )}
                    <a
                      href={svc.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                    >
                      <span>{t('schemes.services.openPortal')}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
