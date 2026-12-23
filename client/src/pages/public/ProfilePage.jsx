import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Building2, CheckCircle2, Clock } from 'lucide-react';
import { fetchPanchayatProfile } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

export function ProfilePage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';

  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['public-panchayat'],
    queryFn: fetchPanchayatProfile,
    retry: 1,
    staleTime: 60000,
  });

  const pick = (loc) => (loc ? (isTe ? loc.te || loc.en : loc.en) : '—');

  return (
    <div>
      <PageHeader
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
        status={profile?.verification?.status || 'pending_verification'}
      />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-2xl bg-sand-100" />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-status-danger/30 bg-terracotta-100 p-6">
            <p className="inline-flex items-center gap-2 text-sm text-status-danger">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('home.errorProfile')}</span>
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-lg border border-forest-900 bg-surface px-4 py-1.5 text-sm font-semibold text-forest-900"
            >
              {t('status.retry')}
            </button>
          </div>
        )}

        {profile && !isLoading && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-forest-900">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                <span>{pick(profile.name)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-sand-200 bg-ivory-50 px-3 py-0.5 text-xs font-medium text-ink-700">
                  {t('profile.sourceLabel')}: {profile.dataSource}
                </span>
                <StatusPill status={profile.verification?.status || 'pending_verification'} />
              </div>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  label: t('home.districtLabel'),
                  value: pick(profile.location?.district),
                  verified: false,
                },
                {
                  label: t('home.mandalLabel'),
                  value: pick(profile.location?.mandal),
                  verified: false,
                },
                {
                  label: t('profile.stateLabel'),
                  value: pick(profile.location?.state),
                  verified: true,
                },
                {
                  label: t('home.pincodeLabel'),
                  value: profile.location?.pincode || '—',
                  verified: false,
                },
                {
                  label: t('profile.lgdLabel'),
                  value: profile.preliminaryIdentifiers?.gpLgdCode || t('profile.lgdPending'),
                  verified: Boolean(profile.preliminaryIdentifiers?.gpLgdCode),
                },
                {
                  label: t('profile.wardCountLabel'),
                  value:
                    profile.preliminaryIdentifiers?.declaredWardCount ?? t('profile.wardPending'),
                  verified: Boolean(profile.preliminaryIdentifiers?.declaredWardCount),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
                >
                  <dt className="flex items-center justify-between gap-2 text-xs font-medium text-ink-600">
                    <span>{row.label}</span>
                    {row.verified ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-status-verified"
                        aria-hidden="true"
                      />
                    ) : (
                      <Clock className="h-3.5 w-3.5 text-status-pending" aria-hidden="true" />
                    )}
                  </dt>
                  <dd className="mt-2 text-base font-bold text-forest-900">{row.value}</dd>
                </div>
              ))}
            </dl>

            <section className="rounded-2xl border border-status-pending/30 bg-gold-100/60 p-6">
              <h2 className="text-base font-bold text-forest-900">{t('profile.noteHeading')}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">
                {profile.verification?.status === 'pending_verification'
                  ? t('home.verificationNoticePending')
                  : profile.verification?.note}
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
