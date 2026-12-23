import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Baby,
  Briefcase,
  ExternalLink,
  FileCheck2,
  GraduationCap,
  HeartPulse,
  Info,
  Laptop,
  PhoneCall,
  Search,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import { fetchCommunityResources } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';

const HUB_LINKS = [
  { to: '/education', domain: 'education', icon: GraduationCap },
  { to: '/youth', domain: 'youth', icon: Laptop },
  { to: '/agriculture', domain: 'agriculture', icon: Sprout },
  { to: '/livelihoods', domain: 'livelihoods', icon: Briefcase },
  { to: '/health', domain: 'health', icon: HeartPulse },
  { to: '/women-empowerment', domain: 'women_empowerment', icon: Users },
  { to: '/child-welfare', domain: 'child_welfare', icon: Baby },
];

export function CommunityHubPage({ domain }) {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');
  const pendingLabel = t('badges.pending_verification');

  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');

  const {
    data: resp,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['community-resources', domain, appliedQuery],
    queryFn: () =>
      fetchCommunityResources({
        domain,
        limit: 24,
        ...(appliedQuery ? { q: appliedQuery } : {}),
      }),
    staleTime: 60000,
  });

  const resources = resp?.data || [];
  const safetyNoteKey = `community.safety.${domain}`;

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedQuery(searchInput.trim());
  };

  return (
    <div>
      <PageHeader
        title={t(`community.domains.${domain}.title`)}
        subtitle={t(`community.domains.${domain}.subtitle`)}
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {/* Domain Navigation Pill Strip */}
        <nav
          aria-label={t('community.hubNavLabel')}
          className="flex flex-wrap gap-2 border-b border-sand-200 pb-4"
        >
          {HUB_LINKS.map((hub) => {
            const Icon = hub.icon;
            const active = hub.domain === domain;
            return (
              <Link
                key={hub.domain}
                to={hub.to}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-forest-900 text-ivory-50'
                    : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t(`community.domains.${hub.domain}.short`)}</span>
              </Link>
            );
          })}
          <Link
            to="/community-resources"
            className="inline-flex items-center gap-1.5 rounded-full border border-terracotta-600/35 bg-terracotta-100/50 px-3.5 py-1.5 text-xs font-bold text-terracotta-700 hover:bg-terracotta-100"
          >
            <span>{t('community.directoryLink')}</span>
          </Link>
        </nav>

        {/* Mandatory Domain Safety Disclaimer */}
        <p
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-status-pending/40 bg-gold-100/50 p-4 text-xs leading-relaxed text-ink-900"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-700" aria-hidden="true" />
          <span>{t(safetyNoteKey, t('community.safety.default'))}</span>
        </p>

        {/* Search */}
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
              placeholder={t('community.searchPlaceholder')}
              aria-label={t('community.searchPlaceholder')}
              className="w-full rounded-xl border border-sand-200 bg-surface py-2.5 pr-4 pl-10 text-sm focus:border-forest-700 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-800"
          >
            {t('community.searchBtn')}
          </button>
        </form>

        {isLoading && (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-2xl border border-sand-200 bg-surface"
              />
            ))}
          </div>
        )}

        {isError && (
          <p
            role="alert"
            className="rounded-xl border border-status-danger/30 bg-terracotta-100 p-4 text-sm text-status-danger"
          >
            {t('community.loadError')}
          </p>
        )}

        {!isLoading && !isError && resources.length === 0 && (
          <p className="rounded-2xl border border-sand-200 bg-surface p-8 text-center text-sm text-ink-600">
            {t('community.emptyResults')}
          </p>
        )}

        {!isLoading && resources.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((r) => {
              const ver = r.verification?.status === 'verified';
              return (
                <article
                  key={r.id}
                  className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-semibold text-ink-700">
                        {r.resourceType.replace(/_/g, ' ')}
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
                        <span>{ver ? t('badges.verified') : pendingLabel}</span>
                      </span>
                    </div>

                    <h2 className="text-base font-extrabold leading-snug text-forest-900">
                      {pick(r.title)}
                    </h2>
                    <p className="text-xs leading-relaxed text-ink-700">{pick(r.summary)}</p>

                    {pick(r.details) && (
                      <p className="rounded-lg border border-sand-200 bg-ivory-50 p-3 text-xs text-ink-700">
                        {pick(r.details)}
                      </p>
                    )}

                    {r.highlights?.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 text-xs text-ink-800">
                        {r.highlights.map((h, i) => (
                          <li key={i}>{pick(h)}</li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-5 space-y-3 border-t border-sand-200 pt-4">
                    {r.relatedSchemeSlugs?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {r.relatedSchemeSlugs.map((slug) => (
                          <Link
                            key={slug}
                            to={`/schemes/${slug}`}
                            className="inline-flex items-center gap-1 rounded-full bg-forest-100 px-2.5 py-0.5 text-[11px] font-bold text-forest-900 hover:bg-forest-200"
                          >
                            <span>{t('community.relatedScheme')}</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {r.helpline ? (
                        <a
                          href={`tel:${r.helpline}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-status-verified"
                        >
                          <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{r.helpline}</span>
                        </a>
                      ) : (
                        <span />
                      )}

                      {r.officialUrl && (
                        <a
                          href={r.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                        >
                          <span>{t('community.openOfficial')}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
