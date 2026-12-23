import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Download,
  FileText,
  Music2,
  Shield,
  Users,
} from 'lucide-react';
import {
  fetchAdminAnthem,
  fetchAdminAuditLogs,
  fetchAdminModeration,
  fetchAdminOverview,
  fetchAdminVerificationQueue,
  updateAdminAnthem,
  updateLaunchIntroSetting,
  getApiErrorMessage,
  apiClient,
} from '../api/apiClient';
import { useAuth } from '../context/useAuth';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusPill } from '../components/StatusPill';

const TABS = [
  { id: 'overview', key: 'admin.tabs.overview', icon: Activity },
  { id: 'verify', key: 'admin.tabs.verify', icon: ClipboardCheck },
  { id: 'moderation', key: 'admin.tabs.moderation', icon: Shield },
  { id: 'audit', key: 'admin.tabs.audit', icon: FileText },
  { id: 'anthem', key: 'admin.tabs.anthem', icon: Music2 },
  { id: 'users', key: 'admin.tabs.users', icon: Users },
];

export function AdminConsolePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [tab, setTab] = useState('overview');
  const [verifyModule, setVerifyModule] = useState('');
  const [auditAction, setAuditAction] = useState('');
  const [notice, setNotice] = useState('');
  const [introEnabled, setIntroEnabled] = useState(true);

  const perms = user?.role?.permissions || [];
  const canReadAnalytics = perms.includes('analytics:read');
  const canReadAudit = perms.includes('audit:read');
  const canModerate = perms.includes('community:moderate');
  const canManageSettings = perms.includes('settings:manage');

  const overviewQ = useQuery({
    queryKey: ['admin-overview'],
    queryFn: fetchAdminOverview,
    enabled: canReadAnalytics,
  });

  const queueQ = useQuery({
    queryKey: ['admin-verify-queue', verifyModule],
    queryFn: () => fetchAdminVerificationQueue(verifyModule || undefined),
    enabled: tab === 'verify' && canReadAnalytics,
  });

  const modQ = useQuery({
    queryKey: ['admin-moderation'],
    queryFn: fetchAdminModeration,
    enabled: tab === 'moderation' && canModerate,
  });

  const auditQ = useQuery({
    queryKey: ['admin-audit-logs', auditAction],
    queryFn: () => fetchAdminAuditLogs(auditAction ? { action: auditAction } : {}),
    enabled: tab === 'audit' && canReadAudit,
  });

  const anthemQ = useQuery({
    queryKey: ['admin-anthem'],
    queryFn: fetchAdminAnthem,
    enabled: tab === 'anthem' && canReadAnalytics,
  });

  const introMutation = useMutation({
    mutationFn: (enabled) => updateLaunchIntroSetting(enabled),
    onSuccess: (res) => {
      setIntroEnabled(Boolean(res?.enabled));
      setNotice(t('admin.anthem.introSaved'));
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: (err) => setNotice(getApiErrorMessage(err, t('admin.errorGeneric'))),
  });

  const anthemSaveMutation = useMutation({
    mutationFn: (payload) => updateAdminAnthem(payload),
    onSuccess: () => {
      setNotice(t('admin.anthem.saved'));
      qc.invalidateQueries({ queryKey: ['admin-anthem'] });
    },
    onError: (err) => setNotice(getApiErrorMessage(err, t('admin.errorGeneric'))),
  });

  const handleExportCsv = async () => {
    try {
      const res = await apiClient.get('/admin/audit-logs/export', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'salugu360-audit-logs.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNotice(getApiErrorMessage(err, t('admin.errorGeneric')));
    }
  };

  const ov = overviewQ.data;
  const anthem = anthemQ.data;

  return (
    <div>
      <PageHeader title={t('admin.title')} subtitle={t('admin.subtitle')} />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* Role & Server-Side RBAC Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-surface px-4 py-3 text-xs text-ink-700 shadow-soft">
          <span className="inline-flex items-center gap-2 font-semibold text-forest-900">
            <Shield className="h-4 w-4 text-forest-700" aria-hidden="true" />
            {t('admin.rbacBanner')}: <strong>{user?.role?.key || 'staff'}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Database className="h-3.5 w-3.5 text-forest-700" aria-hidden="true" />
            DB: <strong>{ov?.system?.databaseConnected ? 'Connected' : 'Check status'}</strong>
          </span>
        </div>

        {notice && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-gold-600/30 bg-gold-100/50 px-4 py-2.5 text-xs font-semibold text-forest-900"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-700" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        {/* Accessible Tabs */}
        <div
          role="tablist"
          aria-label={t('admin.title')}
          className="flex gap-2 overflow-x-auto border-b border-sand-200 pb-3"
        >
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setNotice('');
                  setTab(item.id);
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-forest-900 text-gold-100'
                    : 'border border-sand-200 bg-surface text-ink-700 hover:bg-forest-100'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{t(item.key)}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Overview Dashboard */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {!canReadAnalytics ? (
              <div className="rounded-2xl border border-sand-200 bg-surface p-6 text-sm text-ink-700">
                {t('admin.noPermission')}
              </div>
            ) : overviewQ.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-sand-200 bg-surface"
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: t('admin.cards.pendingVerify'),
                      val: ov?.pendingVerificationTotal ?? 0,
                    },
                    {
                      label: t('admin.cards.grievancesOpen'),
                      val: ov?.counts?.grievances?.open ?? 0,
                    },
                    { label: t('admin.cards.legalGuides'), val: ov?.counts?.legal?.articles ?? 0 },
                    { label: t('admin.cards.schemes'), val: ov?.counts?.schemes?.total ?? 0 },
                    {
                      label: t('admin.cards.community'),
                      val: ov?.counts?.community?.resources ?? 0,
                    },
                    { label: t('admin.cards.heritage'), val: ov?.counts?.heritage?.articles ?? 0 },
                    { label: t('admin.cards.gisFeatures'), val: ov?.counts?.gis?.features ?? 0 },
                    {
                      label: t('admin.cards.reconciledFinance'),
                      val:
                        ov?.counts?.development?.reconciledTotalPaise === null
                          ? t('admin.pendingLabel')
                          : `₹${(ov.counts.development.reconciledTotalPaise / 100).toFixed(2)}`,
                    },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
                    >
                      <p className="text-xs font-semibold text-ink-600">{c.label}</p>
                      <p className="mt-2 text-2xl font-extrabold text-forest-900">{c.val}</p>
                    </div>
                  ))}
                </div>

                {/* Recent Audit Activity */}
                <section className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
                  <h2 className="text-base font-bold text-forest-900">
                    {t('admin.recentActivity')}
                  </h2>
                  {(ov?.recentActivity || []).length === 0 ? (
                    <p className="mt-2 text-sm text-ink-600">{t('admin.emptyActivity')}</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-sand-100 text-xs sm:text-sm">
                      {ov.recentActivity.map((a) => (
                        <li
                          key={a.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-2"
                        >
                          <span className="font-semibold text-forest-900">{a.action}</span>
                          <span className="text-ink-500">
                            {a.actorRole} · {a.resourceType} ·{' '}
                            {new Date(a.createdAt).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}
          </div>
        )}

        {/* TAB 2: Unified Verification Centre */}
        {tab === 'verify' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {['', 'legal', 'schemes', 'community', 'development', 'heritage', 'gis'].map((m) => (
                <button
                  key={m || 'all'}
                  type="button"
                  onClick={() => setVerifyModule(m)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    verifyModule === m
                      ? 'bg-forest-900 text-ivory-50'
                      : 'border border-sand-200 bg-surface text-ink-700'
                  }`}
                >
                  {m ? m.toUpperCase() : t('heritage.filters.all')}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-surface shadow-soft">
              <table className="w-full min-w-[640px] text-left text-xs sm:text-sm">
                <thead className="border-b border-sand-200 bg-ivory-50 text-ink-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Module</th>
                    <th className="px-4 py-3 font-semibold">Title</th>
                    <th className="px-4 py-3 font-semibold">Verification</th>
                    <th className="px-4 py-3 font-semibold">Editorial</th>
                    <th className="px-4 py-3 font-semibold">Consent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-100">
                  {(queueQ.data?.data || []).map((row) => (
                    <tr key={`${row.module}-${row.id}`}>
                      <td className="px-4 py-3 font-bold uppercase text-forest-900">
                        {row.module}
                      </td>
                      <td className="px-4 py-3 text-ink-900">{row.title}</td>
                      <td className="px-4 py-3">
                        <StatusPill status={row.verificationStatus} />
                      </td>
                      <td className="px-4 py-3 text-ink-700">{row.editorialStatus}</td>
                      <td className="px-4 py-3 text-ink-700">{row.culturalConsentStatus}</td>
                    </tr>
                  ))}
                  {(!queueQ.data?.data || queueQ.data.data.length === 0) && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-ink-600">
                        {t('admin.verifyEmpty')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Moderation */}
        {tab === 'moderation' && (
          <div className="grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <h2 className="text-sm font-bold text-forest-900">Pending Proposals</h2>
              <p className="mt-2 text-2xl font-extrabold text-forest-900">
                {modQ.data?.pendingProposals?.length ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <h2 className="text-sm font-bold text-forest-900">Pending Media Drafts</h2>
              <p className="mt-2 text-2xl font-extrabold text-forest-900">
                {modQ.data?.pendingMedia?.length ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <h2 className="text-sm font-bold text-forest-900">Withdrawn Heritage</h2>
              <p className="mt-2 text-2xl font-extrabold text-forest-900">
                {modQ.data?.withdrawnHeritage?.length ?? 0}
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: Audit Logs */}
        {tab === 'audit' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={auditAction}
                onChange={(e) => setAuditAction(e.target.value)}
                placeholder={t('admin.auditFilterPlaceholder')}
                className="w-full max-w-xs rounded-xl border border-sand-200 bg-surface px-3 py-2 text-sm"
              />
              {canReadAudit && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-4 py-2 text-xs font-bold text-ivory-50"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('admin.exportCsv')}
                </button>
              )}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-sand-200 bg-surface shadow-soft">
              <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
                <thead className="border-b border-sand-200 bg-ivory-50 text-ink-600">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Resource</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-100">
                  {(auditQ.data?.data || []).map((log) => (
                    <tr key={log.id}>
                      <td className="px-4 py-2.5 text-ink-600">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-forest-900">{log.actorRole}</td>
                      <td className="px-4 py-2.5 text-ink-900">{log.action}</td>
                      <td className="px-4 py-2.5 text-ink-600">{log.resourceType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: Anthem & Grand Launch Settings */}
        {tab === 'anthem' && (
          <div className="grid gap-6 md:grid-cols-2">
            <section className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-soft">
              <h2 className="text-base font-bold text-forest-900">{t('admin.anthem.title')}</h2>
              <p className="text-xs leading-relaxed text-ink-600">{t('admin.anthem.desc')}</p>
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-ink-500">Audio Configured:</dt>
                  <dd className="font-bold">
                    {anthem?.audioConfigured ? 'Yes' : 'No (Pending Owner)'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Autoplay Allowed:</dt>
                  <dd className="font-bold text-status-verified">False (Locked)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Publication Status:</dt>
                  <dd className="font-bold">{anthem?.publicationStatus || 'draft'}</dd>
                </div>
              </dl>
              {canManageSettings && (
                <button
                  type="button"
                  onClick={() =>
                    anthemSaveMutation.mutate({
                      audioConfigured: false,
                      title: { en: 'Mana Salugu — Official Anthem', te: 'మన సలుగు — అధికారిక గీతం' },
                      publicationStatus: 'draft',
                      rightsConfirmed: false,
                    })
                  }
                  className="rounded-xl border border-sand-200 bg-ivory-50 px-4 py-2 text-xs font-bold text-forest-900 hover:bg-forest-100"
                >
                  {t('admin.anthem.keepDraft')}
                </button>
              )}
            </section>

            <section className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-soft">
              <h2 className="text-base font-bold text-forest-900">
                {t('admin.anthem.launchTitle')}
              </h2>
              <p className="text-xs leading-relaxed text-ink-600">{t('admin.anthem.launchDesc')}</p>
              {canManageSettings && (
                <label className="flex items-center justify-between rounded-xl border border-sand-200 bg-ivory-50 px-4 py-3 text-sm font-medium">
                  <span>{t('admin.anthem.enableIntro')}</span>
                  <input
                    type="checkbox"
                    checked={introEnabled}
                    onChange={(e) => introMutation.mutate(e.target.checked)}
                    className="h-4 w-4 accent-forest-900"
                  />
                </label>
              )}
            </section>
          </div>
        )}

        {/* TAB 6: Quick Links to Ward & User Governance */}
        {tab === 'users' && (
          <div className="grid gap-4 md:grid-cols-2">
            <Link
              to="/ward-admin"
              className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft hover:border-forest-700/40"
            >
              <h2 className="font-bold text-forest-900">{t('admin.links.wardDashboard')}</h2>
              <p className="mt-1 text-xs text-ink-600">{t('admin.links.wardDashboardDesc')}</p>
            </Link>
            <Link
              to="/grievances"
              className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft hover:border-forest-700/40"
            >
              <h2 className="font-bold text-forest-900">{t('admin.links.grievances')}</h2>
              <p className="mt-1 text-xs text-ink-600">{t('admin.links.grievancesDesc')}</p>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
