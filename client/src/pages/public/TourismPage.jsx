import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Leaf, ShieldCheck } from 'lucide-react';
import { fetchHeritageArticles } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { HeritageHubNav } from '../../components/HeritageHubNav';
import { StatusPill } from '../../components/StatusPill';

export function TourismPage() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';

  const { data, isLoading } = useQuery({
    queryKey: ['heritage-tourism'],
    queryFn: () => fetchHeritageArticles({ recordType: 'tourism' }),
  });
  const guides = data?.data || [];

  return (
    <div>
      <PageHeader
        title={t('tourism.title')}
        subtitle={t('tourism.subtitle')}
        status="pending_verification"
      />
      <HeritageHubNav />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-forest-700/30 bg-forest-100/60 p-5 text-sm text-ink-900">
          <p className="inline-flex items-center gap-2 font-bold text-forest-900">
            <ShieldCheck className="h-4 w-4 text-forest-700" aria-hidden="true" />
            {t('tourism.disclaimerTitle')}
          </p>
          <p className="mt-1.5 leading-relaxed text-ink-700">{t('tourism.disclaimerBody')}</p>
          <a
            href="https://tourism.ap.gov.in"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 hover:underline"
          >
            {t('tourism.officialPortal')}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Core Visitor Principles */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['consent', 'waste', 'forest', 'livelihoods'].map((k) => (
            <div key={k} className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <Leaf className="h-5 w-5 text-forest-700" aria-hidden="true" />
              <h2 className="mt-2.5 text-sm font-bold text-forest-900">
                {t(`tourism.principles.${k}.title`)}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-700">
                {t(`tourism.principles.${k}.body`)}
              </p>
            </div>
          ))}
        </section>

        {/* Regional Tourism Awareness Guides */}
        {isLoading ? (
          <div className="h-40 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {guides.map((g) => (
              <article
                key={g.id}
                className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
              >
                <StatusPill status={g.verification?.status || 'pending_verification'} />
                <h3 className="mt-3 text-base font-bold text-forest-900">
                  {isTe && g.title.te ? g.title.te : g.title.en}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">
                  {isTe && g.summary.te ? g.summary.te : g.summary.en}
                </p>
                <Link
                  to={`/heritage/${g.slug}`}
                  className="mt-3 inline-block text-xs font-bold text-forest-700 hover:underline"
                >
                  {t('common.readMore')} →
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
