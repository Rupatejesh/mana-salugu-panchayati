import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ExternalLink, Users } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

export function DemographicsPage() {
  const { t } = useTranslation();

  const gpSlots = [
    t('demographics.totalPopulation'),
    t('demographics.totalHouseholds'),
    t('demographics.stPopulation'),
    t('demographics.literacyRate'),
  ];

  return (
    <div>
      <PageHeader
        title={t('demographics.title')}
        subtitle={t('demographics.subtitle')}
        status="pending_verification"
      />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-xl font-bold text-forest-900">
              <Users className="h-5 w-5" aria-hidden="true" />
              <span>{t('demographics.gpSectionTitle')}</span>
            </h2>
            <StatusPill status="pending_verification" />
          </div>
          <p className="mt-2 text-sm text-ink-600">{t('demographics.gpSectionDesc')}</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {gpSlots.map((label) => (
              <div
                key={label}
                className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
              >
                <p className="text-xs font-medium text-ink-600">{label}</p>
                <p className="mt-2 text-sm font-bold text-status-pending">
                  {t('home.pendingValue')}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Crucial Data-Authenticity Distinction: Village 584765 vs Whole Gram Panchayat */}
        <section className="rounded-2xl border border-terracotta-600/35 bg-terracotta-100/70 p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-terracotta-700"
              aria-hidden="true"
            />
            <div className="space-y-2">
              <h2 className="text-base font-bold text-forest-900">
                {t('demographics.distinctionTitle')}
              </h2>
              <p className="text-sm leading-relaxed text-ink-700">
                {t('demographics.distinctionBody')}
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                <a
                  href="https://lgdirectory.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-forest-900/25 bg-surface px-3 py-1.5 text-forest-900 hover:bg-forest-100"
                >
                  <span>Local Government Directory</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href="https://egramswaraj.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-forest-900/25 bg-surface px-3 py-1.5 text-forest-900 hover:bg-forest-100"
                >
                  <span>eGramSwaraj Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/data-sources"
                  className="inline-flex items-center gap-1 rounded-lg bg-forest-900 px-3 py-1.5 text-ivory-50 hover:bg-forest-700"
                >
                  <span>{t('footer.dataSources')}</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
