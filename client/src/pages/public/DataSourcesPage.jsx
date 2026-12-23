import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Database, ExternalLink } from 'lucide-react';
import { fetchVerificationSummary } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

const PRIMARY_SOURCES = [
  { name: 'India Code', url: 'https://www.indiacode.nic.in', scopeKey: 'indiaCode' },
  { name: 'Local Government Directory (LGD)', url: 'https://lgdirectory.gov.in', scopeKey: 'lgd' },
  { name: 'eGramSwaraj Portal', url: 'https://egramswaraj.gov.in', scopeKey: 'egramswaraj' },
  { name: 'Ministry of Tribal Affairs (MoTA)', url: 'https://tribal.nic.in', scopeKey: 'mota' },
  { name: 'Ministry of Panchayati Raj (MoPR)', url: 'https://panchayat.gov.in', scopeKey: 'mopr' },
  { name: 'ITDA Paderu', url: 'https://itdapaderu.com', scopeKey: 'itda' },
  { name: 'NALSA (Free Legal Aid)', url: 'https://nalsa.gov.in', scopeKey: 'nalsa' },
  { name: 'MeitY / DPDP', url: 'https://www.meity.gov.in', scopeKey: 'meity' },
];

const COLLECTION_LABELS = {
  panchayats: { en: 'Panchayats', te: 'పంచాయతీలు' },
  wards: { en: 'Wards', te: 'వార్డులు' },
  representatives: { en: 'Representatives', te: 'ప్రతినిధులు' },
  schemes: { en: 'Government Schemes', te: 'ప్రభుత్వ పథకాలు' },
  legalArticles: { en: 'Legal Articles', te: 'చట్టపరమైన వ్యాసాలు' },
  developmentProjects: { en: 'Development Projects', te: 'అభివృద్ధి పనులు' },
  announcements: { en: 'Announcements', te: 'ప్రకటనలు' },
};

export function DataSourcesPage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['verification-summary'],
    queryFn: fetchVerificationSummary,
    retry: 1,
    staleTime: 30000,
  });

  const dbConnected = data?.dataSource === 'mongodb' && data?.counts;

  return (
    <div>
      <PageHeader title={t('sources.title')} subtitle={t('sources.subtitle')} status="verified" />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-xl font-bold text-forest-900">
              <Database className="h-5 w-5" aria-hidden="true" />
              <span>{t('sources.liveTitle')}</span>
            </h2>
            {dbConnected ? (
              <StatusPill status="verified" label={t('sources.liveDbBadge')} />
            ) : (
              <StatusPill status="offline" label={t('sources.dbOfflineBadge')} />
            )}
          </div>
          <p className="mt-1.5 text-sm text-ink-600">{t('sources.liveDesc')}</p>

          <div className="mt-5 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            {isLoading && <div className="h-32 animate-pulse rounded-xl bg-sand-100" />}

            {isError && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm text-status-danger">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>{t('home.errorProfile')}</span>
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="rounded-lg border border-forest-900 px-4 py-1.5 text-sm font-semibold text-forest-900"
                >
                  {t('status.retry')}
                </button>
              </div>
            )}

            {!isLoading && !isError && !dbConnected && (
              <p className="rounded-xl border border-status-pending/30 bg-gold-100/60 px-4 py-3 text-sm text-ink-700">
                {t('sources.dbUnavailableNote')}
              </p>
            )}

            {dbConnected && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-sand-200 text-xs font-semibold uppercase tracking-wide text-ink-600">
                    <tr>
                      <th className="py-2.5 pr-4">{t('sources.colCollection')}</th>
                      <th className="px-3 py-2.5 text-right">{t('sources.colTotal')}</th>
                      <th className="px-3 py-2.5 text-right">{t('badges.verified')}</th>
                      <th className="px-3 py-2.5 text-right">{t('badges.pending_verification')}</th>
                      <th className="pl-3 py-2.5 text-right">{t('badges.development_sample')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200">
                    {Object.entries(data.counts).map(([key, stats]) => (
                      <tr key={key}>
                        <td className="py-3 pr-4 font-semibold text-forest-900">
                          {COLLECTION_LABELS[key]
                            ? isTe
                              ? COLLECTION_LABELS[key].te
                              : COLLECTION_LABELS[key].en
                            : key}
                        </td>
                        <td className="px-3 py-3 text-right font-bold">{stats.total}</td>
                        <td className="px-3 py-3 text-right text-status-verified">
                          {stats.byStatus?.verified ?? 0}
                        </td>
                        <td className="px-3 py-3 text-right text-status-pending">
                          {stats.byStatus?.pending_verification ?? 0}
                        </td>
                        <td className="pl-3 py-3 text-right text-terracotta-700">
                          {stats.byStatus?.development_sample ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-forest-900">{t('sources.reposHeading')}</h2>
          <p className="mt-1.5 text-sm text-ink-600">{t('sources.reposDesc')}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRIMARY_SOURCES.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft transition hover:border-forest-700/40"
              >
                <div>
                  <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-900 group-hover:text-terracotta-700">
                    <span>{src.name}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-600">
                    {t(`sources.repos.${src.scopeKey}`)}
                  </p>
                </div>
                <p className="mt-4 text-[11px] font-medium text-ink-500 break-all">{src.url}</p>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
