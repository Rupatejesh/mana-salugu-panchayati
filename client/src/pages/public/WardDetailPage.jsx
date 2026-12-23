import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Droplets,
  Lightbulb,
  School,
  Users,
} from 'lucide-react';
import { fetchWardDetail } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

export function WardDetailPage() {
  const { wardNumber } = useParams();
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';

  const {
    data: ward,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['ward-detail', wardNumber],
    queryFn: () => fetchWardDetail(wardNumber),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6" aria-busy="true">
        <div className="h-44 animate-pulse rounded-2xl bg-sand-100" />
      </div>
    );
  }

  if (isError || !ward) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <AlertTriangle className="mx-auto h-8 w-8 text-status-pending" aria-hidden="true" />
        <h1 className="mt-3 text-2xl font-extrabold text-forest-900">{t('wards.notFoundTitle')}</h1>
        <p className="mt-2 text-sm text-ink-600">{t('wards.notFoundBody')}</p>
        <Link
          to="/wards"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('wards.backToDirectory')}</span>
        </Link>
      </section>
    );
  }

  const infra = ward.infrastructureSummary || {};
  const stats = ward.aggregateStats || {};
  const wardTitle = isTe ? ward.name?.te || ward.name?.en : ward.name?.en;

  return (
    <div>
      <PageHeader
        title={`${t('wards.wardPrefix')} ${ward.wardNumber} — ${wardTitle}`}
        subtitle={ward.habitations?.join(' · ') || t('home.pendingValue')}
        status={ward.verification?.status || 'pending_verification'}
        breadcrumb={`${t('wards.wardPrefix')} ${ward.wardNumber}`}
      />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
        <Link
          to="/wards"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('wards.backToDirectory')}</span>
        </Link>

        {/* Aggregate Stats (Zero household PII) */}
        <section>
          <h2 className="inline-flex items-center gap-2 text-lg font-bold text-forest-900">
            <Users className="h-5 w-5" aria-hidden="true" />
            <span>{t('wards.statsTitle')}</span>
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <dt className="text-xs font-medium text-ink-600">{t('wards.populationLabel')}</dt>
              <dd className="mt-1.5 text-lg font-bold text-forest-900">
                {stats.population ?? t('home.pendingValue')}
              </dd>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <dt className="text-xs font-medium text-ink-600">{t('wards.householdsLabel')}</dt>
              <dd className="mt-1.5 text-lg font-bold text-forest-900">
                {stats.households ?? t('home.pendingValue')}
              </dd>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <dt className="text-xs font-medium text-ink-600">{t('wards.openIssues')}</dt>
              <dd className="mt-1.5 text-lg font-bold text-forest-900">
                {Object.values(ward.indicators?.grievancesByStatus || {}).reduce(
                  (a, b) => a + b,
                  0
                )}
              </dd>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <dt className="text-xs font-medium text-ink-600">{t('wards.trackedWorks')}</dt>
              <dd className="mt-1.5 text-lg font-bold text-forest-900">
                {Object.values(ward.indicators?.projectsByStatus || {}).reduce((a, b) => a + b, 0)}
              </dd>
            </div>
          </dl>
        </section>

        {/* Infrastructure Summary */}
        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-forest-900">{t('wards.infraTitle')}</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: t('wards.schools'), val: infra.schools, Icon: School },
              { label: t('wards.anganwadis'), val: infra.anganwadis, Icon: Building2 },
              { label: t('wards.waterPoints'), val: infra.waterPoints, Icon: Droplets },
              { label: t('wards.streetlights'), val: infra.streetlights, Icon: Lightbulb },
            ].map(({ label, val, Icon }) => (
              <div key={label} className="rounded-xl border border-sand-200 bg-ivory-50 p-4">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-ink-600">
                  <Icon className="h-4 w-4 text-forest-900" aria-hidden="true" />
                  <span>{label}</span>
                </dt>
                <dd className="mt-1.5 text-base font-bold text-forest-900">
                  {val ?? t('home.pendingValue')}
                </dd>
              </div>
            ))}
          </dl>
          {infra.roadConditionNote && (
            <p className="mt-4 text-sm text-ink-700">{infra.roadConditionNote}</p>
          )}
        </section>

        {/* Representatives */}
        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold text-forest-900">{t('wards.repsTitle')}</h2>
          {ward.representatives?.length > 0 ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {ward.representatives.map((rep) => (
                <div key={rep.name} className="rounded-xl border border-sand-200 bg-ivory-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-forest-900">{rep.name}</p>
                    <StatusPill status={rep.verification?.status || 'pending_verification'} />
                  </div>
                  <p className="mt-1 text-xs text-ink-600">
                    {isTe ? rep.roleTitle?.te || rep.roleTitle?.en : rep.roleTitle?.en}
                  </p>
                  {rep.publicContact?.officeHours && (
                    <p className="mt-2 text-xs text-ink-500">{rep.publicContact.officeHours}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-600">{t('wards.noReps')}</p>
          )}
        </section>
      </div>
    </div>
  );
}
