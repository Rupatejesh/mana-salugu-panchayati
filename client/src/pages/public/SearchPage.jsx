import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import { fetchGlobalSearch, fetchSearchSuggestions } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

const CATEGORIES = [
  '',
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

export function SearchPage() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';
  const [params, setParams] = useSearchParams();
  const initialQ = params.get('q') || '';
  const [input, setInput] = useState(initialQ);
  const [category, setCategory] = useState(params.get('category') || '');
  const activeQ = params.get('q') || '';

  const suggQ = useQuery({
    queryKey: ['search-suggestions'],
    queryFn: fetchSearchSuggestions,
  });

  const searchQ = useQuery({
    queryKey: ['global-search', activeQ, category],
    queryFn: () =>
      fetchGlobalSearch({
        q: activeQ,
        ...(category ? { category } : {}),
        limit: 20,
      }),
    enabled: activeQ.trim().length >= 2,
  });

  const submitSearch = (val, cat = category) => {
    const trimmed = val.trim();
    if (trimmed.length < 2) return;
    setInput(trimmed);
    const next = { q: trimmed };
    if (cat) next.category = cat;
    setParams(next);
  };

  const results = searchQ.data?.data || [];

  return (
    <div>
      <PageHeader title={t('search.title')} subtitle={t('search.subtitle')} />

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        {/* Search Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(input);
          }}
          className="flex gap-2"
          role="search"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('search.placeholder')}
              aria-label={t('search.placeholder')}
              maxLength={120}
              className="w-full rounded-xl border border-sand-200 bg-surface py-3 pr-4 pl-10 text-sm text-ink-900 shadow-soft focus:border-forest-700 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-forest-900 px-5 py-3 text-sm font-bold text-gold-100 hover:bg-forest-800"
          >
            {t('search.button')}
          </button>
        </form>

        {/* Suggested Queries */}
        {(suggQ.data || []).length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-500">{t('search.suggestions')}:</span>
            {suggQ.data.map((s) => {
              const label = isTe ? s.te : s.en;
              return (
                <button
                  key={s.en}
                  type="button"
                  onClick={() => submitSearch(isTe ? s.te : s.en)}
                  className="rounded-full border border-sand-200 bg-surface px-3 py-1 text-xs font-medium text-forest-900 hover:bg-forest-100"
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c || 'all'}
              type="button"
              onClick={() => {
                setCategory(c);
                if (activeQ.length >= 2) submitSearch(activeQ, c);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                category === c
                  ? 'bg-forest-900 text-ivory-50'
                  : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
              }`}
            >
              {c ? t(`search.categories.${c}`) : t('heritage.filters.all')}
            </button>
          ))}
        </div>

        {/* Accessible Results Announcement & List */}
        {activeQ.trim().length >= 2 && (
          <div aria-live="polite" className="space-y-4">
            <p className="text-xs font-semibold text-ink-600">
              {searchQ.isLoading
                ? t('search.searching')
                : t('search.resultsCount', { count: searchQ.data?.meta?.total ?? 0, q: activeQ })}
            </p>

            {searchQ.isLoading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-24 animate-pulse rounded-2xl border border-sand-200 bg-surface"
                  />
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-sand-200 bg-surface p-8 text-center text-sm text-ink-600">
                {t('search.empty')}
              </div>
            ) : (
              <ul className="space-y-3">
                {results.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-forest-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-forest-900">
                        {t(`search.categories.${item.category}`)}
                      </span>
                      <StatusPill status={item.verificationStatus} />
                    </div>
                    <h2 className="mt-2 text-base font-bold text-forest-900">
                      {isTe && item.title.te ? item.title.te : item.title.en}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-700">
                      {isTe && item.summary.te ? item.summary.te : item.summary.en}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-bold">
                      <Link
                        to={item.url}
                        className="inline-flex items-center gap-1 text-forest-900 hover:underline"
                      >
                        {t('common.readMore')}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {item.sourceUrl && (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-ink-600 hover:text-forest-900 hover:underline"
                        >
                          {t('search.officialSource')}
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <p className="rounded-xl border border-sand-200 bg-ivory-50 px-4 py-3 text-xs text-ink-600">
          {t('search.privacyNote')}
        </p>
      </div>
    </div>
  );
}
