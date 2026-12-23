import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Calendar, Flame, ShieldAlert } from 'lucide-react';
import { fetchCulturalEvents, fetchHeritageArticles } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { HeritageHubNav } from '../../components/HeritageHubNav';
import { StatusPill } from '../../components/StatusPill';

export function FestivalsPage() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';

  const eventsQuery = useQuery({
    queryKey: ['cultural-events'],
    queryFn: () => fetchCulturalEvents(),
  });
  const cultureQuery = useQuery({
    queryKey: ['heritage-culture'],
    queryFn: () => fetchHeritageArticles({ recordType: 'culture' }),
  });

  const events = eventsQuery.data?.data || [];
  const cultureGuides = cultureQuery.data?.data || [];

  return (
    <div>
      <PageHeader
        title={t('festivals.title')}
        subtitle={t('festivals.subtitle')}
        status="pending_verification"
      />
      <HeritageHubNav />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
        {/* Upcoming Verified Cultural Events */}
        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-soft">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-forest-900">
            <Calendar className="h-5 w-5 text-terracotta-600" aria-hidden="true" />
            {t('festivals.upcomingTitle')}
          </h2>

          {events.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-sand-200 bg-ivory-50 p-6 text-sm text-ink-700">
              <p className="font-semibold text-forest-900">{t('festivals.emptyTitle')}</p>
              <p className="mt-1">{t('festivals.emptyBody')}</p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {events.map((ev) => (
                <article key={ev.id} className="rounded-xl border border-sand-200 p-4">
                  <StatusPill status={ev.verification?.status || 'pending_verification'} />
                  <h3 className="mt-2 font-bold text-forest-900">
                    {isTe && ev.title.te ? ev.title.te : ev.title.en}
                  </h3>
                  <p className="mt-1 text-sm text-ink-700">
                    {isTe && ev.description.te ? ev.description.te : ev.description.en}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Regional Folk Arts & Dhimsa Awareness */}
        <section className="space-y-4">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-forest-900">
            <Flame className="h-5 w-5 text-gold-700" aria-hidden="true" />
            {t('festivals.awarenessTitle')}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {cultureGuides.map((g) => (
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
        </section>

        <div className="rounded-2xl border border-gold-600/30 bg-gold-100/40 p-4 text-sm text-ink-700">
          <p className="inline-flex items-center gap-2 font-bold text-forest-900">
            <ShieldAlert className="h-4 w-4 text-gold-700" aria-hidden="true" />
            {t('festivals.sacredGuardTitle')}
          </p>
          <p className="mt-1">{t('festivals.sacredGuardBody')}</p>
        </div>
      </div>
    </div>
  );
}
