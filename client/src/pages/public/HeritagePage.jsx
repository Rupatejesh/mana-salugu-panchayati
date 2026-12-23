import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Mic, Search, ShieldAlert } from 'lucide-react';
import { fetchHeritageArticles } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { HeritageHubNav } from '../../components/HeritageHubNav';
import { StatusPill } from '../../components/StatusPill';
import { AnthemSection } from '../../components/AnthemSection';

const SCOPE_LABELS = {
  asr_regional: { en: 'ASR Regional Context', te: 'ASR ప్రాంతీయ నేపథ్యం' },
  national_context: { en: 'National Context', te: 'జాతీయ నేపథ్యం' },
  salugu_verified: { en: 'Salugu Verified', te: 'సలుగు ధృవీకృతం' },
};

export function HeritagePage() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';
  const [recordType, setRecordType] = useState('');
  const [q, setQ] = useState('');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['heritage-articles', recordType, q],
    queryFn: () =>
      fetchHeritageArticles({
        ...(recordType ? { recordType } : {}),
        ...(q.trim() ? { q: q.trim() } : {}),
      }),
  });

  const items = data?.data || [];

  return (
    <div>
      <PageHeader
        title={t('heritage.museum.title')}
        subtitle={t('heritage.museum.subtitle')}
        status="pending_verification"
      />
      <HeritageHubNav />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        {/* Official Mana Salugu Anthem Showcase */}
        <AnthemSection />

        {/* Honest Scope & Consent Notice */}
        <div className="rounded-2xl border border-gold-600/30 bg-gold-100/40 p-4 text-sm text-ink-900">
          <p className="inline-flex items-center gap-2 font-bold text-forest-900">
            <ShieldAlert className="h-4 w-4 text-gold-700" aria-hidden="true" />
            {t('heritage.scopeNotice.title')}
          </p>
          <p className="mt-1 leading-relaxed text-ink-700">{t('heritage.scopeNotice.body')}</p>
        </div>

        {/* Search & Record-Type Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('heritage.searchPlaceholder')}
              aria-label={t('heritage.searchPlaceholder')}
              className="w-full rounded-xl border border-sand-200 bg-surface py-2.5 pr-3 pl-9 text-sm text-ink-900 focus:border-forest-700 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: '', label: t('heritage.filters.all') },
              { id: 'heritage', label: t('heritage.filters.heritage') },
              { id: 'culture', label: t('heritage.filters.culture') },
              { id: 'oral_history', label: t('heritage.filters.oralHistory') },
              { id: 'tourism', label: t('heritage.filters.tourism') },
            ].map((f) => (
              <button
                key={f.id || 'all'}
                type="button"
                onClick={() => setRecordType(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  recordType === f.id
                    ? 'bg-forest-900 text-ivory-50'
                    : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Grid */}
        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-52 animate-pulse rounded-2xl border border-sand-200 bg-surface"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-status-danger/30 bg-surface p-6 text-sm text-status-danger">
            {t('common.errorLoading')}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-sand-200 bg-surface p-10 text-center text-sm text-ink-600">
            {t('heritage.empty')}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const scope = SCOPE_LABELS[item.scopeLevel] || SCOPE_LABELS.asr_regional;
              return (
                <article
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft transition hover:border-forest-700/40"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-forest-100 px-2.5 py-0.5 text-[11px] font-bold text-forest-900">
                        {isTe ? scope.te : scope.en}
                      </span>
                      <StatusPill status={item.verification?.status || 'pending_verification'} />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-forest-900">
                      {isTe && item.title.te ? item.title.te : item.title.en}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-700">
                      {isTe && item.summary.te ? item.summary.te : item.summary.en}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-sand-100 pt-3">
                    <span className="text-[11px] font-medium text-ink-500">
                      {t('heritage.consentLabel')}:{' '}
                      <strong>{t(`heritage.consent.${item.culturalConsentStatus}`)}</strong>
                    </span>
                    <Link
                      to={`/heritage/${item.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-bold text-forest-900 hover:underline"
                    >
                      {t('common.readMore')}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Oral History Consent-Gated Archive Notice */}
        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-soft">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta-100 text-terracotta-700">
              <Mic className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-forest-900">
                {t('heritage.oralHistory.title')}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-700">
                {t('heritage.oralHistory.body')}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
