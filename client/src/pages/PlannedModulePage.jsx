import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CalendarClock } from 'lucide-react';
import { StatusPill } from '../components/StatusPill';

export function PlannedModulePage({ titleEn, titleTe, phaseNumber }) {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-sand-200 bg-surface p-8 shadow-card sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-900">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            {t('modulePage.plannedTag')} {phaseNumber}
          </span>
          <StatusPill status="pending_verification" />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold text-forest-900 sm:text-3xl">
          {isTe ? titleTe : titleEn}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
          {t('modulePage.desc')}
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition hover:bg-forest-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('modulePage.backHome')}</span>
        </Link>
      </div>
    </section>
  );
}
