import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, CheckCircle2, LayoutDashboard, Save } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { fetchWardDashboard, getApiErrorMessage, updateWardRecord } from '../api/apiClient';
import { Button } from '../components/ui/Button';
import { StatusPill } from '../components/StatusPill';

export function WardDashboardPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const qc = useQueryClient();
  const isTe = i18n.language === 'te';
  const assignedIds = user?.assignedWardIds || [];
  const [selectedWardId, setSelectedWardId] = useState(assignedIds[0] || '');
  const [roadNote, setRoadNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['ward-dashboard', selectedWardId],
    queryFn: () => fetchWardDashboard(selectedWardId),
    enabled: Boolean(selectedWardId),
    retry: 1,
  });

  const handleSaveNote = async (e) => {
    e.preventDefault();
    if (!selectedWardId) return;
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      await updateWardRecord(selectedWardId, {
        infrastructureSummary: { roadConditionNote: roadNote.trim() },
      });
      await qc.invalidateQueries({ queryKey: ['ward-dashboard', selectedWardId] });
      setFeedback({ type: 'ok', text: t('wardAdmin.saved') });
      setRoadNote('');
    } catch (err) {
      setFeedback({ type: 'err', text: getApiErrorMessage(err, t('wardAdmin.saveError')) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="inline-flex items-center gap-2 text-2xl font-extrabold text-forest-900">
            <LayoutDashboard className="h-6 w-6" aria-hidden="true" />
            <span>{t('wardAdmin.title')}</span>
          </h1>
          <p className="mt-1 text-sm text-ink-600">{t('wardAdmin.subtitle')}</p>
        </div>

        {assignedIds.length > 1 && (
          <select
            value={selectedWardId}
            onChange={(e) => setSelectedWardId(e.target.value)}
            aria-label={t('wardAdmin.selectWard')}
            className="rounded-lg border border-sand-200 bg-surface px-3 py-2 text-sm"
          >
            {assignedIds.map((id, i) => (
              <option key={id} value={id}>
                {t('wards.wardPrefix')} #{i + 1}
              </option>
            ))}
          </select>
        )}
      </div>

      {assignedIds.length === 0 && (
        <div className="rounded-2xl border border-status-pending/30 bg-gold-100/60 p-6 text-sm text-ink-700">
          {t('wardAdmin.noAssignedWards')}
        </div>
      )}

      {selectedWardId && isLoading && (
        <div className="h-40 animate-pulse rounded-2xl bg-sand-100" aria-busy="true" />
      )}

      {selectedWardId && isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-status-danger/30 bg-terracotta-100 p-5">
          <p className="inline-flex items-center gap-2 text-sm text-status-danger">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>{t('wardAdmin.loadError')}</span>
          </p>
          <Button variant="secondary" onClick={() => refetch()}>
            {t('status.retry')}
          </Button>
        </div>
      )}

      {data && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
            <h2 className="text-lg font-bold text-forest-900">
              {t('wards.wardPrefix')} {data.ward.wardNumber} —{' '}
              {isTe ? data.ward.name?.te || data.ward.name?.en : data.ward.name?.en}
            </h2>
            <StatusPill status={data.ward.verification?.status || 'pending_verification'} />
          </div>

          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <dt className="text-xs font-medium text-ink-600">{t('wardAdmin.openGrievances')}</dt>
              <dd className="mt-1 text-2xl font-extrabold text-terracotta-700">
                {data.metrics.openGrievances}
              </dd>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <dt className="text-xs font-medium text-ink-600">
                {t('wardAdmin.resolvedGrievances')}
              </dt>
              <dd className="mt-1 text-2xl font-extrabold text-status-verified">
                {data.metrics.resolvedGrievances}
              </dd>
            </div>
            <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
              <dt className="text-xs font-medium text-ink-600">{t('wardAdmin.projects')}</dt>
              <dd className="mt-1 text-2xl font-extrabold text-forest-900">
                {data.metrics.totalProjects}
              </dd>
            </div>
          </dl>

          {feedback.text && (
            <p
              role={feedback.type === 'err' ? 'alert' : 'status'}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${
                feedback.type === 'err'
                  ? 'border-status-danger/30 bg-terracotta-100 text-status-danger'
                  : 'border-status-verified/30 bg-forest-100 text-status-verified'
              }`}
            >
              {feedback.type === 'ok' && <CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
              <span>{feedback.text}</span>
            </p>
          )}

          <form
            onSubmit={handleSaveNote}
            className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
          >
            <h3 className="text-base font-bold text-forest-900">
              {t('wardAdmin.updateRoadTitle')}
            </h3>
            <textarea
              rows={3}
              value={roadNote}
              onChange={(e) => setRoadNote(e.target.value)}
              placeholder={
                data.ward.infrastructureSummary?.roadConditionNote || t('wardAdmin.roadPlaceholder')
              }
              className="w-full rounded-lg border border-sand-200 bg-ivory-50 p-3 text-sm text-ink-900 focus:border-forest-700 focus:outline-none"
            />
            <Button type="submit" loading={saving} disabled={!roadNote.trim()}>
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{t('portal.saveBtn')}</span>
            </Button>
          </form>
        </>
      )}
    </section>
  );
}
