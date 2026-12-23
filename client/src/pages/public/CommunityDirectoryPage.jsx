import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, ExternalLink } from 'lucide-react';
import { fetchCommunityInstitutions } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';

export function CommunityDirectoryPage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');

  const { data: resp, isLoading } = useQuery({
    queryKey: ['community-institutions'],
    queryFn: () => fetchCommunityInstitutions(),
    staleTime: 60000,
  });

  const institutions = resp?.data || [];

  return (
    <div>
      <PageHeader
        title={t('community.institutions.title')}
        subtitle={t('community.institutions.subtitle')}
      />

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        {isLoading ? (
          <div className="h-44 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
        ) : institutions.length === 0 ? (
          <div className="rounded-2xl border border-sand-200 bg-surface p-10 text-center shadow-card">
            <Building2 className="mx-auto h-10 w-10 text-forest-700" aria-hidden="true" />
            <h2 className="mt-3 text-base font-extrabold text-forest-900">
              {t('community.institutions.emptyTitle')}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600">
              {t('community.institutions.emptyDesc')}
            </p>
            <Link
              to="/education"
              className="mt-5 inline-block rounded-lg bg-forest-900 px-5 py-2.5 text-xs font-bold text-ivory-50"
            >
              {t('community.institutions.exploreHubs')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {institutions.map((inst) => (
              <article
                key={inst.id}
                className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-card space-y-2"
              >
                <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-semibold text-ink-700">
                  {inst.institutionType}
                </span>
                <h2 className="text-base font-bold text-forest-900">{pick(inst.name)}</h2>
                <p className="text-xs text-ink-700">{pick(inst.servicesSummary)}</p>
                {inst.officialUrl && (
                  <a
                    href={inst.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-forest-900"
                  >
                    <span>{t('community.openOfficial')}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
