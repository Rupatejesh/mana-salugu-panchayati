import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, CheckCircle2, ClipboardCopy, Info, Search, Send } from 'lucide-react';
import {
  fetchWards,
  getApiErrorMessage,
  submitAuthGrievance,
  submitGuestGrievance,
  trackGrievance,
} from '../../api/apiClient';
import { useAuth } from '../../context/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';

const CATEGORIES = [
  'drinking_water',
  'roads',
  'drainage',
  'sanitation',
  'streetlights',
  'electricity',
  'public_infrastructure',
  'education',
  'healthcare',
  'welfare_schemes',
  'environmental_concerns',
  'land_related_concerns',
  'forest_rights_concerns',
  'public_service_delivery',
  'other',
];

const INPUT_CLS =
  'w-full rounded-lg border border-sand-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none';

export function GrievancesPage() {
  const { t, i18n } = useTranslation();
  const { isAuthenticated } = useAuth();
  const isTe = i18n.language === 'te';

  const [tab, setTab] = useState('submit');
  const [receipt, setReceipt] = useState(null);
  const [copied, setCopied] = useState(false);
  const [submitErr, setSubmitErr] = useState('');
  const [trackErr, setTrackErr] = useState('');
  const [tracked, setTracked] = useState(null);

  const { data: wardsResp } = useQuery({
    queryKey: ['grievance-wards-list'],
    queryFn: () => fetchWards({ limit: 100, includeSamples: 'true' }),
    staleTime: 60000,
    retry: 1,
  });
  const wards = wardsResp?.data || [];

  const submitSchema = z.object({
    wardId: z.string().min(1, t('grievances.validation.ward')),
    category: z.enum(CATEGORIES),
    title: z.string().trim().min(5, t('grievances.validation.title')).max(160),
    description: z.string().trim().min(10, t('grievances.validation.desc')).max(3000),
    contactEmail: z.string().trim().email(t('auth.validation.email')).optional().or(z.literal('')),
    privacyAccepted: isAuthenticated
      ? z.boolean().optional()
      : z.boolean().refine((v) => v === true, t('auth.validation.privacyRequired')),
  });

  const trackSchema = z.object({
    trackingCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^SLG-\d{4}-\d{6}$/, t('grievances.validation.code')),
    lookupToken: z.string().trim().min(6, t('grievances.validation.token')),
  });

  const submitForm = useForm({
    resolver: zodResolver(submitSchema),
    defaultValues: {
      wardId: '',
      category: 'drinking_water',
      title: '',
      description: '',
      contactEmail: '',
      privacyAccepted: false,
    },
  });

  const trackForm = useForm({
    resolver: zodResolver(trackSchema),
    defaultValues: { trackingCode: '', lookupToken: '' },
  });

  const onSubmitIssue = async (values) => {
    setSubmitErr('');
    setReceipt(null);
    try {
      const payload = {
        wardId: values.wardId,
        category: values.category,
        title: values.title,
        description: values.description,
        contactEmail: values.contactEmail || '',
      };
      const result = isAuthenticated
        ? await submitAuthGrievance(payload)
        : await submitGuestGrievance({ ...payload, privacyAccepted: values.privacyAccepted });
      setReceipt(result);
      submitForm.reset();
    } catch (err) {
      setSubmitErr(getApiErrorMessage(err, t('grievances.errors.submitFailed')));
    }
  };

  const onTrackIssue = async (values) => {
    setTrackErr('');
    setTracked(null);
    try {
      const result = await trackGrievance(values);
      setTracked(result);
    } catch (err) {
      setTrackErr(getApiErrorMessage(err, t('grievances.errors.trackFailed')));
    }
  };

  const handleCopyReceipt = async () => {
    if (!receipt) return;
    const text = `Tracking Code: ${receipt.grievance.trackingCode}\nLookup PIN: ${receipt.lookupToken}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted browsers.
    }
  };

  return (
    <div>
      <PageHeader title={t('grievances.title')} subtitle={t('grievances.subtitle')} />

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <p className="flex items-start gap-2 rounded-xl border border-status-info/30 bg-forest-100/60 p-4 text-xs leading-relaxed text-ink-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-status-info" aria-hidden="true" />
          <span>{t('grievances.officialDisclaimer')}</span>
        </p>

        {/* Accessible Tab Switcher */}
        <div
          role="tablist"
          aria-label={t('grievances.title')}
          className="flex gap-2 border-b border-sand-200 pb-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'submit'}
            onClick={() => setTab('submit')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === 'submit' ? 'bg-forest-900 text-ivory-50' : 'text-ink-700 hover:bg-sand-100'
            }`}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t('grievances.tabSubmit')}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'track'}
            onClick={() => setTab('track')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
              tab === 'track' ? 'bg-forest-900 text-ivory-50' : 'text-ink-700 hover:bg-sand-100'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{t('grievances.tabTrack')}</span>
          </button>
        </div>

        {/* SUBMIT TAB */}
        {tab === 'submit' && (
          <div className="space-y-6">
            {receipt && (
              <div
                role="status"
                className="rounded-2xl border border-status-verified/35 bg-forest-100 p-6 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 font-bold text-status-verified">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span>{t('grievances.receiptTitle')}</span>
                  </p>
                  <Button variant="secondary" onClick={handleCopyReceipt}>
                    <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
                    <span>{copied ? t('grievances.copied') : t('grievances.copyBtn')}</span>
                  </Button>
                </div>
                <dl className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg bg-surface p-3 border border-sand-200">
                    <dt className="text-xs text-ink-600">{t('grievances.trackingCodeLabel')}</dt>
                    <dd className="mt-1 font-mono text-base font-extrabold text-forest-900">
                      {receipt.grievance.trackingCode}
                    </dd>
                  </div>
                  <div className="rounded-lg bg-surface p-3 border border-sand-200">
                    <dt className="text-xs text-ink-600">{t('grievances.lookupTokenLabel')}</dt>
                    <dd className="mt-1 font-mono text-base font-extrabold text-terracotta-700">
                      {receipt.lookupToken}
                    </dd>
                  </div>
                </dl>
                <p className="text-xs text-ink-700">{t('grievances.savePinWarning')}</p>
              </div>
            )}

            <form
              onSubmit={submitForm.handleSubmit(onSubmitIssue)}
              className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
              noValidate
            >
              {submitErr && (
                <p
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-status-danger/30 bg-terracotta-100 px-3.5 py-2.5 text-sm font-medium text-status-danger"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submitErr}</span>
                </p>
              )}

              {wards.length === 0 && (
                <p className="rounded-lg border border-status-pending/30 bg-gold-100/60 px-3.5 py-2.5 text-xs text-ink-700">
                  {t('grievances.noWardsHint')}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="grv-ward"
                  label={t('grievances.wardLabel')}
                  error={submitForm.formState.errors.wardId?.message}
                  required
                >
                  <select id="grv-ward" className={INPUT_CLS} {...submitForm.register('wardId')}>
                    <option value="">{t('grievances.selectWard')}</option>
                    {wards.map((w) => (
                      <option key={w.id} value={w.id}>
                        {t('wards.wardPrefix')} {w.wardNumber} —{' '}
                        {isTe ? w.name?.te || w.name?.en : w.name?.en}
                      </option>
                    ))}
                  </select>
                </FormField>

                <FormField
                  id="grv-cat"
                  label={t('grievances.categoryLabel')}
                  error={submitForm.formState.errors.category?.message}
                  required
                >
                  <select id="grv-cat" className={INPUT_CLS} {...submitForm.register('category')}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {t(`grievances.categories.${c}`)}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              <FormField
                id="grv-title"
                label={t('grievances.titleLabel')}
                error={submitForm.formState.errors.title?.message}
                required
              >
                <input
                  id="grv-title"
                  type="text"
                  className={INPUT_CLS}
                  {...submitForm.register('title')}
                />
              </FormField>

              <FormField
                id="grv-desc"
                label={t('grievances.descLabel')}
                error={submitForm.formState.errors.description?.message}
                required
              >
                <textarea
                  id="grv-desc"
                  rows={4}
                  className={INPUT_CLS}
                  {...submitForm.register('description')}
                />
              </FormField>

              <FormField
                id="grv-email"
                label={t('grievances.emailOptional')}
                error={submitForm.formState.errors.contactEmail?.message}
              >
                <input
                  id="grv-email"
                  type="email"
                  className={INPUT_CLS}
                  placeholder="name@example.com"
                  {...submitForm.register('contactEmail')}
                />
              </FormField>

              {!isAuthenticated && (
                <div className="space-y-1.5 rounded-xl border border-sand-200 bg-ivory-50 p-3.5">
                  <label className="flex items-start gap-2.5 text-xs text-ink-700">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 accent-forest-900"
                      {...submitForm.register('privacyAccepted')}
                    />
                    <span>{t('grievances.privacyConsent')}</span>
                  </label>
                  {submitForm.formState.errors.privacyAccepted?.message && (
                    <p role="alert" className="text-xs font-medium text-status-danger">
                      {submitForm.formState.errors.privacyAccepted.message}
                    </p>
                  )}
                </div>
              )}

              <Button
                type="submit"
                variant="terracotta"
                loading={submitForm.formState.isSubmitting}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{t('grievances.submitBtn')}</span>
              </Button>
            </form>
          </div>
        )}

        {/* TRACK TAB */}
        {tab === 'track' && (
          <div className="space-y-6">
            <form
              onSubmit={trackForm.handleSubmit(onTrackIssue)}
              className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
              noValidate
            >
              {trackErr && (
                <p
                  role="alert"
                  className="rounded-lg border border-status-danger/30 bg-terracotta-100 px-3.5 py-2.5 text-sm font-medium text-status-danger"
                >
                  {trackErr}
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="trk-code"
                  label={t('grievances.trackingCodeLabel')}
                  error={trackForm.formState.errors.trackingCode?.message}
                  required
                >
                  <input
                    id="trk-code"
                    type="text"
                    placeholder="SLG-2026-123456"
                    className={INPUT_CLS}
                    {...trackForm.register('trackingCode')}
                  />
                </FormField>

                <FormField
                  id="trk-pin"
                  label={t('grievances.lookupTokenLabel')}
                  error={trackForm.formState.errors.lookupToken?.message}
                  required
                >
                  <input
                    id="trk-pin"
                    type="text"
                    className={INPUT_CLS}
                    {...trackForm.register('lookupToken')}
                  />
                </FormField>
              </div>

              <Button type="submit" loading={trackForm.formState.isSubmitting}>
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{t('grievances.trackBtn')}</span>
              </Button>
            </form>

            {tracked && (
              <div className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-ink-500">
                      {tracked.trackingCode}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-forest-900">{tracked.title}</h2>
                  </div>
                  <span className="rounded-full bg-forest-100 px-3 py-1 text-xs font-bold text-forest-900 uppercase">
                    {t(`grievances.statuses.${tracked.status}`, tracked.status)}
                  </span>
                </div>
                <p className="text-sm text-ink-700">{tracked.description}</p>
                {tracked.resolutionSummary && (
                  <p className="rounded-lg border border-status-verified/30 bg-forest-100 p-3 text-xs text-status-verified">
                    {tracked.resolutionSummary}
                  </p>
                )}

                {tracked.history?.length > 0 && (
                  <div className="border-t border-sand-200 pt-4">
                    <h3 className="text-sm font-bold text-forest-900">
                      {t('grievances.timelineTitle')}
                    </h3>
                    <ol className="mt-3 space-y-2.5 text-xs">
                      {tracked.history.map((h) => (
                        <li
                          key={h.id}
                          className="rounded-lg border border-sand-200 bg-ivory-50 p-3"
                        >
                          <span className="font-bold text-forest-900">
                            {h.toStatus
                              ? t(`grievances.statuses.${h.toStatus}`, h.toStatus)
                              : h.action}
                          </span>
                          {h.note && <p className="mt-1 text-ink-600">{h.note}</p>}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
