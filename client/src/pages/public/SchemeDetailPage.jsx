import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, FileCheck2, Info, ShieldCheck } from 'lucide-react';
import { fetchSchemeDetail } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';

export function SchemeDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');

  const {
    data: scheme,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['scheme-detail', slug],
    queryFn: () => fetchSchemeDetail(slug),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6" aria-busy="true">
        <div className="h-60 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
      </div>
    );
  }

  if (isError || !scheme) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-extrabold text-forest-900">{t('schemes.notFound')}</h1>
        <Link
          to="/schemes"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('schemes.backToDirectory')}</span>
        </Link>
      </div>
    );
  }

  const ver = scheme.verification?.status === 'verified';

  return (
    <div>
      <PageHeader
        title={pick(scheme.title)}
        subtitle={scheme.department}
        breadcrumbs={[{ label: t('nav.schemes'), to: '/schemes' }, { label: pick(scheme.title) }]}
      />

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/schemes"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-terracotta-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('schemes.backToDirectory')}</span>
          </Link>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-900">
              {t(`schemes.operational.${scheme.operationalStatus}`, scheme.operationalStatus)}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                ver ? 'bg-forest-100 text-status-verified' : 'bg-gold-100/80 text-ink-900'
              }`}
            >
              {ver ? (
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{ver ? t('badges.verified') : t('badges.pending_verification')}</span>
            </span>
          </div>
        </div>

        <p className="flex items-start gap-2 rounded-xl border border-status-pending/40 bg-gold-100/50 p-4 text-xs text-ink-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-700" aria-hidden="true" />
          <span>{t('schemes.disclaimer')}</span>
        </p>

        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card space-y-4">
          <h2 className="text-lg font-extrabold text-forest-900">
            {t('schemes.detail.objective')}
          </h2>
          <p className="text-sm leading-relaxed text-ink-800">{pick(scheme.objective)}</p>

          <div className="grid gap-4 border-t border-sand-200 pt-4 sm:grid-cols-2 text-xs">
            <div>
              <p className="font-bold text-ink-600">{t('schemes.detail.beneficiaries')}</p>
              <p className="mt-1 text-ink-900">{pick(scheme.targetBeneficiaries) || '—'}</p>
            </div>
            <div>
              <p className="font-bold text-ink-600">{t('schemes.detail.geography')}</p>
              <p className="mt-1 text-ink-900">{pick(scheme.geographicApplicability) || '—'}</p>
            </div>
          </div>
        </section>

        <div className="grid gap-5 sm:grid-cols-2">
          <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-base font-extrabold text-forest-900">
              {t('schemes.detail.eligibility')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">{pick(scheme.eligibility)}</p>
          </section>
          <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-base font-extrabold text-forest-900">
              {t('schemes.detail.benefits')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">{pick(scheme.benefits)}</p>
          </section>
        </div>

        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card space-y-4">
          <h2 className="text-lg font-extrabold text-forest-900">{t('schemes.detail.docs')}</h2>
          <ul className="list-disc pl-5 text-sm text-ink-700 space-y-1">
            {scheme.requiredDocs?.map((d, i) => (
              <li key={i}>{pick(d)}</li>
            ))}
          </ul>

          <div className="border-t border-sand-200 pt-4">
            <h3 className="text-sm font-bold text-forest-900">{t('schemes.detail.process')}</h3>
            <p className="mt-1.5 text-sm text-ink-700">{pick(scheme.applicationProcess)}</p>
          </div>

          {scheme.officialUrl && (
            <a
              href={scheme.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-800"
            >
              <span>{t('schemes.services.openPortal')}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </section>

        {scheme.sourceReferences?.length > 0 && (
          <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card space-y-3">
            <h2 className="text-base font-extrabold text-forest-900">
              {t('schemes.detail.sources')}
            </h2>
            <div className="flex flex-wrap gap-3">
              {scheme.sourceReferences.map((ref, idx) => (
                <a
                  key={idx}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 bg-ivory-50 px-3.5 py-2 text-xs font-bold text-forest-900 hover:border-forest-700"
                >
                  <span>{ref.title}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
            {scheme.verification?.reviewNotes && (
              <p className="text-xs text-ink-600">{scheme.verification.reviewNotes}</p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
