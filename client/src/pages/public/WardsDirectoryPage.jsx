import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ArrowRight, MapPin, Search } from 'lucide-react';
import { fetchWards } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

export function WardsDirectoryPage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const [search, setSearch] = useState('');
  const [includeSamples, setIncludeSamples] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-wards', search.trim(), includeSamples],
    queryFn: () =>
      fetchWards({
        limit: 50,
        ...(search.trim() ? { q: search.trim() } : {}),
        ...(includeSamples ? { includeSamples: 'true' } : {}),
      }),
    retry: 1,
    staleTime: 30000,
  });

  const wards = data?.data || [];
  const dbUnavailable = data?.meta?.dataSource === 'database_unavailable';

  return (
    <div>
      <PageHeader
        title={t('wards.title')}
        subtitle={t('wards.subtitle')}
        status="pending_verification"
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6">
        {/* Search & Sample Toggle */}
        <div className="flex flex-col gap-3 rounded-2xl border border-sand-200 bg-surface p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('wards.searchPlaceholder')}
              aria-label={t('wards.searchPlaceholder')}
              className="w-full rounded-lg border border-sand-200 bg-ivory-50 py-2 pr-3 pl-9 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-700">
            <input
              type="checkbox"
              checked={includeSamples}
              onChange={(e) => setIncludeSamples(e.target.checked)}
              className="h-4 w-4 accent-forest-900"
            />
            <span>{t('wards.showSamples')}</span>
          </label>
        </div>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-36 animate-pulse rounded-2xl bg-sand-100" />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-status-danger/30 bg-terracotta-100 p-6">
            <p className="inline-flex items-center gap-2 text-sm text-status-danger">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>{t('home.errorProfile')}</span>
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg border border-forest-900 bg-surface px-4 py-1.5 text-sm font-semibold text-forest-900"
            >
              {t('status.retry')}
            </button>
          </div>
        )}

        {!isLoading && !isError && dbUnavailable && (
          <div className="rounded-2xl border border-status-pending/30 bg-gold-100/60 p-6 text-sm text-ink-700">
            {t('sources.dbUnavailableNote')}
          </div>
        )}

        {!isLoading && !isError && !dbUnavailable && wards.length === 0 && (
          <div className="rounded-2xl border border-sand-200 bg-surface p-8 text-center shadow-soft">
            <MapPin className="mx-auto h-8 w-8 text-status-pending" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-forest-900">{t('wards.emptyTitle')}</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600">{t('wards.emptyBody')}</p>
            <Link
              to="/data-sources"
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-forest-900 px-4 py-2 text-sm font-semibold text-ivory-50 hover:bg-forest-700"
            >
              <span>{t('footer.dataSources')}</span>
            </Link>
          </div>
        )}

        {!isLoading && !isError && wards.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {wards.map((ward) => (
              <Link
                key={ward.id}
                to={`/wards/${ward.wardNumber}`}
                className="group flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-forest-700/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-forest-100 px-2.5 py-1 text-xs font-bold text-forest-900">
                      {t('wards.wardPrefix')} {ward.wardNumber}
                    </span>
                    <StatusPill status={ward.verification?.status || 'pending_verification'} />
                  </div>
                  <h2 className="mt-4 text-base font-bold text-forest-900 group-hover:text-terracotta-700">
                    {isTe ? ward.name?.te || ward.name?.en : ward.name?.en}
                  </h2>
                  {ward.habitations?.length > 0 && (
                    <p className="mt-1.5 text-xs text-ink-600">
                      {ward.habitations.slice(0, 3).join(' · ')}
                    </p>
                  )}
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest-900 group-hover:text-terracotta-700">
                  <span>{t('wards.viewProfile')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
