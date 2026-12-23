import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, HeartHandshake, ShieldCheck, ArrowRight, Database, Users } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';

export function AboutPage() {
  const { t } = useTranslation();

  const pillars = [
    {
      Icon: ShieldCheck,
      title: t('about.pillar1Title'),
      desc: t('about.pillar1Desc'),
    },
    {
      Icon: HeartHandshake,
      title: t('about.pillar2Title'),
      desc: t('about.pillar2Desc'),
    },
    {
      Icon: Compass,
      title: t('about.pillar3Title'),
      desc: t('about.pillar3Desc'),
    },
  ];

  return (
    <div>
      <PageHeader
        title={t('about.title')}
        subtitle={t('about.subtitle')}
        status="pending_verification"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-lg font-bold text-forest-900">{t('about.visionTitle')}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-700">{t('about.visionBody')}</p>
          </article>
          <article className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-lg font-bold text-forest-900">{t('about.missionTitle')}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-700">{t('about.missionBody')}</p>
          </article>
        </div>

        <section>
          <h2 className="text-xl font-bold text-forest-900">{t('about.pillarsHeading')}</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {pillars.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-soft"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-900">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-forest-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-status-pending/30 bg-gold-100/60 p-6">
          <h2 className="text-base font-bold text-forest-900">{t('about.independentHeading')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">{t('about.independentBody')}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 rounded-lg bg-forest-900 px-4 py-2 text-sm font-semibold text-ivory-50 hover:bg-forest-700"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              <span>{t('nav.profile')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/demographics"
              className="inline-flex items-center gap-1.5 rounded-lg border border-forest-900 bg-surface px-4 py-2 text-sm font-semibold text-forest-900 hover:bg-forest-100"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>{t('nav.demographics')}</span>
            </Link>
            <Link
              to="/disclaimer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sand-200 bg-surface px-4 py-2 text-sm font-semibold text-ink-700 hover:bg-sand-100"
            >
              <span>{t('footer.disclaimerLink')}</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
