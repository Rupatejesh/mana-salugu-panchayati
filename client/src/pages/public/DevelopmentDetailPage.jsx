import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileCheck2, ShieldCheck } from 'lucide-react';
import { fetchDevelopmentProject } from '../../api/apiClient';
import { formatINR } from '../../utils/currency';
import { PageHeader } from '../../components/ui/PageHeader';

export function DevelopmentDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');
  const pendingLabel = t('badges.pending_verification');

  const {
    data: project,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['dev-project', slug],
    queryFn: () => fetchDevelopmentProject(slug),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6" aria-busy="true">
        <div className="h-60 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-extrabold text-forest-900">{t('development.notFound')}</h1>
        <Link
          to="/development"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('development.backToDirectory')}</span>
        </Link>
      </div>
    );
  }

  const ver = project.verification?.status === 'verified';
  const fp = project.financialsPaise || {};
  const stages = [
    'proposed',
    'sanctioned',
    'allocated',
    'released',
    'committed',
    'expenditure',
    'refund',
    'reconciledBalance',
  ];

  return (
    <div>
      <PageHeader
        title={pick(project.title)}
        subtitle={`${project.financialYear} · ${project.implementingDept || pendingLabel}`}
        breadcrumbs={[
          { label: t('nav.development'), to: '/development' },
          { label: pick(project.title) },
        ]}
      />

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/development"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-terracotta-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('development.backToDirectory')}</span>
          </Link>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              ver ? 'bg-forest-100 text-status-verified' : 'bg-gold-100/80 text-ink-900'
            }`}
          >
            {ver ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{ver ? t('badges.verified') : pendingLabel}</span>
          </span>
        </div>

        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
          <h2 className="text-base font-extrabold text-forest-900">
            {t('development.financialBreakdown')}
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {stages.map((s) => (
              <div key={s} className="rounded-xl border border-sand-200 bg-ivory-50 p-3.5">
                <dt className="text-ink-600">{t(`development.metrics.${s}`, s)}</dt>
                <dd className="mt-1 text-sm font-extrabold text-forest-900">
                  {formatINR(fp[s], pendingLabel)}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <Link
          to="/grievances"
          className="inline-flex items-center gap-2 rounded-lg bg-terracotta-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-terracotta-700"
        >
          <span>{t('development.reportWorkIssue')}</span>
        </Link>
      </div>
    </div>
  );
}
