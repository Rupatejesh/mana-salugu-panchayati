import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ArrowRight,
  BarChart3,
  ExternalLink,
  FolderKanban,
  Info,
  Landmark,
  Search,
} from 'lucide-react';
import {
  fetchDevelopmentProjects,
  fetchFinancialDashboard,
  fetchFundingGuides,
  fetchProjectCategories,
} from '../../api/apiClient';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/ui/PageHeader';

export function DevelopmentPage({ initialTab = 'projects' }) {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');

  const [tab, setTab] = useState(initialTab);
  const [financialYear, setFinancialYear] = useState('');
  const [category, setCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['dev-categories'],
    queryFn: fetchProjectCategories,
    staleTime: 60000,
  });

  const { data: projectsResp, isLoading: projectsLoading } = useQuery({
    queryKey: ['dev-projects', appliedQuery, category, financialYear],
    queryFn: () =>
      fetchDevelopmentProjects({
        limit: 24,
        ...(appliedQuery ? { q: appliedQuery } : {}),
        ...(category ? { category } : {}),
        ...(financialYear ? { financialYear } : {}),
      }),
    staleTime: 60000,
  });

  const { data: dashboard } = useQuery({
    queryKey: ['dev-dashboard', financialYear, category],
    queryFn: () =>
      fetchFinancialDashboard({
        ...(financialYear ? { financialYear } : {}),
        ...(category ? { category } : {}),
      }),
    staleTime: 60000,
  });

  const { data: fundingGuides = [] } = useQuery({
    queryKey: ['dev-funding'],
    queryFn: fetchFundingGuides,
    staleTime: 60000,
    enabled: tab === 'funding',
  });

  const projects = projectsResp?.data || [];
  const pendingLabel = t('badges.pending_verification');

  const chartData = (dashboard?.byCategory || []).map((b) => ({
    name: t(`development.categories.${b.category}`, b.category),
    sanctioned: b.sanctionedPaise === null ? 0 : b.sanctionedPaise / 100,
    expenditure: b.expenditurePaise === null ? 0 : b.expenditurePaise / 100,
  }));

  const summaryCards = [
    { key: 'sanctioned', value: dashboard?.totalsPaise?.sanctioned },
    { key: 'allocated', value: dashboard?.totalsPaise?.allocated },
    { key: 'released', value: dashboard?.totalsPaise?.released },
    { key: 'expenditure', value: dashboard?.totalsPaise?.expenditure },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(searchInput.trim());
  };

  return (
    <div>
      <PageHeader title={t('development.title')} subtitle={t('development.subtitle')} />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <p
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-status-info/30 bg-forest-100/60 p-4 text-xs leading-relaxed text-ink-800"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-status-info" aria-hidden="true" />
          <span>{t('development.integrityNotice')}</span>
        </p>

        {/* Accessible 3-Tab Switcher */}
        <div
          role="tablist"
          aria-label={t('development.title')}
          className="flex flex-wrap gap-2 border-b border-sand-200 pb-3"
        >
          {[
            { id: 'projects', label: t('development.tabs.projects'), icon: FolderKanban },
            { id: 'dashboard', label: t('development.tabs.dashboard'), icon: BarChart3 },
            { id: 'funding', label: t('development.tabs.funding'), icon: Landmark },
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

        {/* Financial Year & Category Filters */}
        {(tab === 'projects' || tab === 'dashboard') && (
          <div className="flex flex-wrap gap-3">
            <select
              aria-label={t('development.fyFilterLabel')}
              value={financialYear}
              onChange={(e) => setFinancialYear(e.target.value)}
              className="rounded-xl border border-sand-200 bg-surface px-3.5 py-2 text-sm text-ink-800"
            >
              <option value="">{t('development.allYears')}</option>
              <option value="2026-27">FY 2026-27 (Apr–Mar)</option>
              <option value="2025-26">FY 2025-26 (Apr–Mar)</option>
              <option value="2024-25">FY 2024-25 (Apr–Mar)</option>
            </select>

            <select
              aria-label={t('development.categoryFilterLabel')}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-sand-200 bg-surface px-3.5 py-2 text-sm text-ink-800"
            >
              <option value="">{t('development.allCategories')}</option>
              {categories.map((c) => (
                <option key={c.category} value={c.category}>
                  {t(`development.categories.${c.category}`, c.category)} ({c.count})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* TAB 1: PROJECTS DIRECTORY */}
        {tab === 'projects' && (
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
                  placeholder={t('development.searchPlaceholder')}
                  aria-label={t('development.searchPlaceholder')}
                  className="w-full rounded-xl border border-sand-200 bg-surface py-2.5 pr-4 pl-10 text-sm focus:border-forest-700 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-800"
              >
                {t('development.searchBtn')}
              </button>
            </form>

            {projectsLoading ? (
              <div className="h-44 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
            ) : projects.length === 0 ? (
              <div className="rounded-2xl border border-sand-200 bg-surface p-10 text-center shadow-card">
                <FolderKanban className="mx-auto h-10 w-10 text-forest-700" aria-hidden="true" />
                <h2 className="mt-3 text-base font-extrabold text-forest-900">
                  {t('development.emptyTitle')}
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600">
                  {t('development.emptyDesc')}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/grievances"
                    className="rounded-lg bg-terracotta-600 px-4 py-2 text-xs font-bold text-white hover:bg-terracotta-700"
                  >
                    {t('development.reportWorkIssue')}
                  </Link>
                  <Link
                    to="/rights/rti-act-2005-transparency"
                    className="rounded-lg border border-sand-200 bg-surface px-4 py-2 text-xs font-bold text-forest-900 hover:bg-sand-100"
                  >
                    {t('development.rtiGuideLink')}
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {projects.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-ink-600">
                        {p.projectRef || p.financialYear}
                      </span>
                      <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-ink-900">
                        {p.verification?.status === 'verified'
                          ? t('badges.verified')
                          : pendingLabel}
                      </span>
                    </div>
                    <h2 className="text-base font-extrabold text-forest-900">
                      <Link to={`/development/${p.slug}`} className="hover:underline">
                        {pick(p.title)}
                      </Link>
                    </h2>
                    <dl className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <dt className="text-ink-500">{t('development.metrics.sanctioned')}</dt>
                        <dd className="font-bold text-forest-900">
                          {formatINR(p.financialsPaise?.sanctioned, pendingLabel)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-500">{t('development.metrics.expenditure')}</dt>
                        <dd className="font-bold text-terracotta-700">
                          {formatINR(p.financialsPaise?.expenditure, pendingLabel)}
                        </dd>
                      </div>
                    </dl>
                    <Link
                      to={`/development/${p.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                    >
                      <span>{t('development.viewProject')}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PUBLIC FINANCIAL DASHBOARD (Recharts + Accessible Data Table) */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {summaryCards.map((c) => (
                <div
                  key={c.key}
                  className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-card"
                >
                  <p className="text-xs font-semibold text-ink-600">
                    {t(`development.metrics.${c.key}`)}
                  </p>
                  <p className="mt-2 text-lg font-extrabold text-forest-900">
                    {formatINR(c.value, pendingLabel)}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-extrabold text-forest-900">
                  {t('development.chartHeading')}
                </h2>
                <span className="text-xs font-medium text-ink-600">
                  {t('development.verifiedVsPending')}: {dashboard?.verifiedProjects ?? 0} /{' '}
                  {dashboard?.pendingProjects ?? 0}
                </span>
              </div>

              {chartData.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-sand-200 bg-ivory-50 p-8 text-center">
                  <BarChart3 className="mx-auto h-8 w-8 text-ink-500" aria-hidden="true" />
                  <p className="mt-2 text-sm font-medium text-ink-700">
                    {t('development.emptyChart')}
                  </p>
                </div>
              ) : (
                <div className="mt-6 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4dac8" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="sanctioned" name="Sanctioned (₹)" fill="#184334" />
                      <Bar dataKey="expenditure" name="Expenditure (₹)" fill="#b85334" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: FUNDING SOURCES & OFFICIAL AUDIT PORTALS */}
        {tab === 'funding' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-forest-900">
                {t('development.funding.heading')}
              </h2>
              <p className="mt-1 text-sm text-ink-600">{t('development.funding.subtitle')}</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {fundingGuides.map((g) => (
                <article
                  key={g.code}
                  className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-5 shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-ink-500">{g.code}</span>
                      <span className="rounded-full bg-gold-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-ink-900">
                        {pendingLabel}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-extrabold text-forest-900">
                      {pick(g.name)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-700">{pick(g.desc)}</p>
                  </div>
                  <a
                    href={g.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                  >
                    <span>{g.portalLabel}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
