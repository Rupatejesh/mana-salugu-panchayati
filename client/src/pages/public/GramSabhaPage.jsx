import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  Info,
  Landmark,
  MessageSquarePlus,
  PhoneCall,
  Search,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  fetchApprovedProposals,
  fetchGovernanceDirectory,
  fetchGpdpPriorities,
  fetchGramSabhaMeetings,
  fetchResolutions,
  fetchSocialAuditGuide,
  fetchWards,
  getApiErrorMessage,
  submitCommunityProposal,
  trackCommunityProposal,
} from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';

const INPUT_CLS =
  'w-full rounded-lg border border-sand-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none';

const PROPOSAL_CATEGORIES = [
  'water',
  'roads',
  'sanitation',
  'education',
  'health',
  'agriculture_livelihoods',
  'women_child',
  'tribal_welfare',
  'youth_employment',
  'environment',
  'governance',
  'other',
];

export function GramSabhaPage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');

  const [tab, setTab] = useState('meetings');
  const [meetingYear, setMeetingYear] = useState('');
  const [proposalReceipt, setProposalReceipt] = useState(null);
  const [proposalErr, setProposalErr] = useState('');
  const [trackCode, setTrackCode] = useState('');
  const [trackPin, setTrackPin] = useState('');
  const [trackedProposal, setTrackedProposal] = useState(null);
  const [trackErr, setTrackErr] = useState('');

  const { data: meetingsResp, isLoading: meetingsLoading } = useQuery({
    queryKey: ['gs-meetings', meetingYear],
    queryFn: () =>
      fetchGramSabhaMeetings({ limit: 20, ...(meetingYear ? { financialYear: meetingYear } : {}) }),
    staleTime: 60000,
  });

  const { data: resolutionsResp } = useQuery({
    queryKey: ['gs-resolutions'],
    queryFn: () => fetchResolutions({ limit: 30 }),
    staleTime: 60000,
    enabled: tab === 'resolutions',
  });

  const { data: proposalsResp } = useQuery({
    queryKey: ['gs-proposals'],
    queryFn: () => fetchApprovedProposals({ limit: 20 }),
    staleTime: 60000,
    enabled: tab === 'participate',
  });

  const { data: wardsResp } = useQuery({
    queryKey: ['gs-wards'],
    queryFn: () => fetchWards({ limit: 100, includeSamples: 'true' }),
    staleTime: 60000,
    enabled: tab === 'participate',
  });

  const { data: gpdpList = [] } = useQuery({
    queryKey: ['gs-gpdp'],
    queryFn: fetchGpdpPriorities,
    staleTime: 60000,
    enabled: tab === 'gpdp',
  });

  const { data: auditSteps = [] } = useQuery({
    queryKey: ['gs-audit'],
    queryFn: fetchSocialAuditGuide,
    staleTime: 60000,
    enabled: tab === 'gpdp',
  });

  const { data: directory = [] } = useQuery({
    queryKey: ['gs-directory'],
    queryFn: fetchGovernanceDirectory,
    staleTime: 60000,
    enabled: tab === 'directory',
  });

  const meetings = meetingsResp?.data || [];
  const resolutions = resolutionsResp?.data || [];
  const proposals = proposalsResp?.data || [];
  const wards = wardsResp?.data || [];

  const proposalSchema = z.object({
    wardId: z.string().optional(),
    category: z.enum(PROPOSAL_CATEGORIES),
    proposalType: z.enum(['suggestion', 'development_proposal', 'feedback', 'discussion_topic']),
    title: z.string().trim().min(5, t('governance.validation.title')).max(160),
    description: z.string().trim().min(10, t('governance.validation.desc')).max(2000),
    privacyAccepted: z.boolean().refine((v) => v === true, t('auth.validation.privacyRequired')),
  });

  const form = useForm({
    resolver: zodResolver(proposalSchema),
    defaultValues: {
      wardId: '',
      category: 'water',
      proposalType: 'suggestion',
      title: '',
      description: '',
      privacyAccepted: false,
    },
  });

  const onSubmitProposal = async (values) => {
    setProposalErr('');
    setProposalReceipt(null);
    try {
      const result = await submitCommunityProposal({
        ...values,
        wardId: values.wardId || null,
      });
      setProposalReceipt(result);
      form.reset();
    } catch (err) {
      setProposalErr(getApiErrorMessage(err, t('governance.errors.submitFailed')));
    }
  };

  const handleTrackProposal = async (e) => {
    e.preventDefault();
    setTrackErr('');
    setTrackedProposal(null);
    const cleaned = trackCode.trim().toUpperCase();
    const cleanedPin = trackPin.trim();
    if (!/^PRP-\d{4}-\d{6}$/.test(cleaned) || cleanedPin.length < 6) {
      setTrackErr(t('governance.validation.code'));
      return;
    }
    try {
      const res = await trackCommunityProposal({ trackingCode: cleaned, lookupToken: cleanedPin });
      setTrackedProposal(res);
    } catch (err) {
      setTrackErr(getApiErrorMessage(err, t('governance.errors.trackFailed')));
    }
  };

  return (
    <div>
      <PageHeader title={t('governance.title')} subtitle={t('governance.subtitle')} />

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {/* Mandatory Non-Binding Notice */}
        <div
          role="note"
          className="flex flex-col gap-3 rounded-2xl border border-status-info/30 bg-forest-100/60 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-status-info" aria-hidden="true" />
            <span>{t('governance.nonBindingNotice')}</span>
          </p>
          <Link
            to="/rights/pesa-act-1996-gram-sabha"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-bold text-ivory-50 hover:bg-forest-800"
          >
            <span>{t('governance.learnPesa')}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Accessible 5-Tab Bar */}
        <div
          role="tablist"
          aria-label={t('governance.title')}
          className="flex flex-wrap gap-2 border-b border-sand-200 pb-3"
        >
          {[
            { id: 'meetings', label: t('governance.tabs.meetings'), icon: CalendarDays },
            { id: 'resolutions', label: t('governance.tabs.resolutions'), icon: FileCheck2 },
            { id: 'participate', label: t('governance.tabs.participate'), icon: MessageSquarePlus },
            { id: 'gpdp', label: t('governance.tabs.gpdp'), icon: ClipboardList },
            { id: 'directory', label: t('governance.tabs.directory'), icon: Landmark },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-forest-900 text-ivory-50'
                    : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MEETINGS & ARCHIVE */}
        {tab === 'meetings' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-forest-900">
                {t('governance.meetings.heading')}
              </h2>
              <select
                aria-label={t('governance.meetings.yearFilter')}
                value={meetingYear}
                onChange={(e) => setMeetingYear(e.target.value)}
                className="rounded-lg border border-sand-200 bg-surface px-3 py-2 text-xs font-semibold text-ink-800"
              >
                <option value="">{t('governance.meetings.allYears')}</option>
                <option value="2026-27">2026-27</option>
                <option value="2025-26">2025-26</option>
                <option value="2024-25">2024-25</option>
              </select>
            </div>

            {meetingsLoading && (
              <div className="h-40 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
            )}

            {!meetingsLoading && meetings.length === 0 && (
              <div className="rounded-2xl border border-sand-200 bg-surface p-8 text-center shadow-card">
                <CalendarDays className="mx-auto h-9 w-9 text-forest-700" aria-hidden="true" />
                <h3 className="mt-3 text-base font-bold text-forest-900">
                  {t('governance.meetings.emptyTitle')}
                </h3>
                <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600">
                  {t('governance.meetings.emptyDesc')}
                </p>
              </div>
            )}

            {meetings.length > 0 && (
              <div className="grid gap-5 md:grid-cols-2">
                {meetings.map((m) => (
                  <article
                    key={m.id}
                    className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-ink-600">
                        {m.meetingNumber} · {m.financialYear}
                      </span>
                      <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-ink-900">
                        {m.verification?.status === 'verified'
                          ? t('badges.verified')
                          : t('badges.pending_verification')}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-forest-900">{pick(m.title)}</h3>
                    <p className="text-xs text-ink-600">
                      {new Date(m.scheduledDate).toLocaleDateString(isTe ? 'te-IN' : 'en-IN')}
                      {m.timeLabel ? ` · ${m.timeLabel}` : ''} · {pick(m.venue)}
                    </p>
                    {m.agendaItems?.length > 0 && (
                      <ul className="list-disc pl-5 text-xs text-ink-700 space-y-1">
                        {m.agendaItems.slice(0, 4).map((a) => (
                          <li key={a.order}>{pick(a.title)}</li>
                        ))}
                      </ul>
                    )}
                    {pick(m.minutesSummary) && (
                      <p className="rounded-lg bg-ivory-50 p-3 text-xs text-ink-700 border border-sand-200">
                        {pick(m.minutesSummary)}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: RESOLUTIONS */}
        {tab === 'resolutions' && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-forest-900">
              {t('governance.resolutions.heading')}
            </h2>
            {resolutions.length === 0 ? (
              <div className="rounded-2xl border border-sand-200 bg-surface p-8 text-center shadow-card">
                <FileCheck2 className="mx-auto h-9 w-9 text-forest-700" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-ink-700">
                  {t('governance.resolutions.emptyDesc')}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {resolutions.map((r) => (
                  <article
                    key={r.id}
                    className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-card space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-ink-600">
                        {r.resolutionNumber}
                      </span>
                      <span className="rounded-full bg-forest-100 px-2.5 py-0.5 text-xs font-semibold text-forest-900">
                        {r.implementationStatus}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-forest-900">{pick(r.title)}</h3>
                    <p className="text-xs text-ink-700">{pick(r.summary)}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CITIZEN PARTICIPATION */}
        {tab === 'participate' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-5">
              {proposalReceipt && (
                <div
                  role="status"
                  className="rounded-2xl border border-status-verified/35 bg-forest-100 p-5 space-y-2"
                >
                  <p className="inline-flex items-center gap-2 font-bold text-status-verified">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <span>{t('governance.participate.receiptTitle')}</span>
                  </p>
                  <p className="font-mono text-base font-extrabold text-forest-900">
                    {proposalReceipt.trackingCode}
                  </p>
                  {proposalReceipt.lookupToken && (
                    <p className="font-mono text-sm font-bold text-terracotta-700">
                      PIN: {proposalReceipt.lookupToken}
                    </p>
                  )}
                  <p className="text-xs text-ink-700">{t('governance.participate.receiptNote')}</p>
                </div>
              )}

              <form
                onSubmit={form.handleSubmit(onSubmitProposal)}
                className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
                noValidate
              >
                <h2 className="text-base font-extrabold text-forest-900">
                  {t('governance.participate.formTitle')}
                </h2>

                {proposalErr && (
                  <p
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-status-danger/30 bg-terracotta-100 px-3 py-2 text-xs font-medium text-status-danger"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{proposalErr}</span>
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField id="prop-cat" label={t('governance.participate.categoryLabel')}>
                    <select id="prop-cat" className={INPUT_CLS} {...form.register('category')}>
                      {PROPOSAL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {t(`governance.categories.${c}`, c)}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField id="prop-ward" label={t('grievances.wardLabel')}>
                    <select id="prop-ward" className={INPUT_CLS} {...form.register('wardId')}>
                      <option value="">{t('governance.participate.allVillage')}</option>
                      {wards.map((w) => (
                        <option key={w.id} value={w.id}>
                          {t('wards.wardPrefix')} {w.wardNumber} —{' '}
                          {isTe ? w.name?.te || w.name?.en : w.name?.en}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>

                <FormField
                  id="prop-title"
                  label={t('governance.participate.titleLabel')}
                  error={form.formState.errors.title?.message}
                  required
                >
                  <input
                    id="prop-title"
                    type="text"
                    className={INPUT_CLS}
                    {...form.register('title')}
                  />
                </FormField>

                <FormField
                  id="prop-desc"
                  label={t('governance.participate.descLabel')}
                  error={form.formState.errors.description?.message}
                  required
                >
                  <textarea
                    id="prop-desc"
                    rows={3}
                    className={INPUT_CLS}
                    {...form.register('description')}
                  />
                </FormField>

                <label className="flex items-start gap-2.5 rounded-xl border border-sand-200 bg-ivory-50 p-3 text-xs text-ink-700">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-forest-900"
                    {...form.register('privacyAccepted')}
                  />
                  <span>{t('governance.participate.consentText')}</span>
                </label>
                {form.formState.errors.privacyAccepted?.message && (
                  <p role="alert" className="text-xs font-medium text-status-danger">
                    {form.formState.errors.privacyAccepted.message}
                  </p>
                )}

                <Button type="submit" variant="terracotta" loading={form.formState.isSubmitting}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{t('governance.participate.submitBtn')}</span>
                </Button>
              </form>
            </div>

            {/* Track & Approved Public Suggestions */}
            <div className="space-y-5">
              <form
                onSubmit={handleTrackProposal}
                className="space-y-3 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
              >
                <h2 className="text-base font-extrabold text-forest-900">
                  {t('governance.participate.trackHeading')}
                </h2>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={trackCode}
                    onChange={(e) => setTrackCode(e.target.value)}
                    placeholder="PRP-2026-123456"
                    aria-label={t('governance.participate.trackHeading')}
                    className={INPUT_CLS}
                  />
                  <input
                    type="text"
                    value={trackPin}
                    onChange={(e) => setTrackPin(e.target.value)}
                    placeholder="PIN"
                    aria-label="Lookup PIN"
                    className={INPUT_CLS}
                  />
                  <Button type="submit">
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
                {trackErr && <p className="text-xs font-medium text-status-danger">{trackErr}</p>}
                {trackedProposal && (
                  <div className="rounded-lg border border-sand-200 bg-ivory-50 p-3 text-xs space-y-1">
                    <p className="font-bold text-forest-900">{trackedProposal.title}</p>
                    <p className="text-ink-600">
                      {trackedProposal.trackingCode} · {trackedProposal.moderationStatus} ·{' '}
                      {trackedProposal.status}
                    </p>
                  </div>
                )}
              </form>

              <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
                <h2 className="text-base font-extrabold text-forest-900">
                  {t('governance.participate.approvedHeading')}
                </h2>
                {proposals.length === 0 ? (
                  <p className="mt-2 text-xs text-ink-600">
                    {t('governance.participate.emptyApproved')}
                  </p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {proposals.map((p) => (
                      <li
                        key={p.id}
                        className="rounded-xl border border-sand-200 bg-ivory-50 p-3.5 text-xs space-y-1"
                      >
                        <p className="font-bold text-forest-900">{p.title}</p>
                        <p className="text-ink-700">{p.description}</p>
                        {p.staffResponse?.text && (
                          <p className="mt-1 font-semibold text-status-verified">
                            {p.staffResponse.text}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GPDP PRIORITIES & SOCIAL AUDIT */}
        {tab === 'gpdp' && (
          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-extrabold text-forest-900">
                {t('governance.gpdp.heading')}
              </h2>
              <p className="mt-1 text-sm text-ink-600">{t('governance.gpdp.subtitle')}</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gpdpList.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-card"
                  >
                    <h3 className="text-sm font-extrabold text-forest-900">{pick(item.label)}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-700">{pick(item.desc)}</p>
                    <span className="mt-3 inline-block rounded-full bg-gold-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-ink-800">
                      {t('governance.gpdp.budgetPending')}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-forest-900">
                {t('governance.socialAudit.heading')}
              </h2>
              <ol className="mt-4 grid gap-4 sm:grid-cols-2">
                {auditSteps.map((s) => (
                  <li
                    key={s.step}
                    className="rounded-xl border border-sand-200 bg-ivory-50 p-4 space-y-1.5"
                  >
                    <span className="font-mono text-xs font-extrabold text-terracotta-700">
                      {t('governance.socialAudit.stepLabel')} {s.step}
                    </span>
                    <h3 className="text-sm font-bold text-forest-900">{pick(s.title)}</h3>
                    <p className="text-xs leading-relaxed text-ink-700">{pick(s.desc)}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/rights/rti-act-2005-transparency"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                >
                  <span>{t('governance.socialAudit.rtiLink')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/rights/mgnrega-act-2005-employment"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-900 hover:text-terracotta-700"
                >
                  <span>{t('governance.socialAudit.mgnregaLink')}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </section>
          </div>
        )}

        {/* TAB 5: GOVERNANCE HIERARCHY DIRECTORY */}
        {tab === 'directory' && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-forest-900">
              {t('governance.directory.heading')}
            </h2>
            <p className="text-sm text-ink-600">{t('governance.directory.subtitle')}</p>

            <ol className="space-y-3">
              {directory.map((node) => {
                const isVerified = node.contactStatus === 'verified';
                return (
                  <li
                    key={node.id}
                    className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-card"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest-900 text-xs font-extrabold text-gold-100">
                          {node.level}
                        </span>
                        <div>
                          <h3 className="text-base font-extrabold text-forest-900">
                            {pick(node.role)}
                          </h3>
                          <p className="text-xs text-ink-600">{pick(node.jurisdiction)}</p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isVerified
                            ? 'bg-forest-100 text-status-verified'
                            : 'bg-gold-100/80 text-ink-900'
                        }`}
                      >
                        {isVerified ? (
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isVerified ? t('badges.verified') : t('badges.pending_verification')}
                        </span>
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-ink-700">
                      {pick(node.responsibilities)}
                    </p>
                    <p className="mt-2 text-xs text-ink-600">
                      <strong>{t('governance.directory.escalation')}:</strong>{' '}
                      {pick(node.escalationRoute)}
                    </p>

                    {node.officialContact && (
                      <div className="mt-3 flex flex-wrap gap-3 text-xs">
                        {node.officialContact.website && (
                          <a
                            href={node.officialContact.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-bold text-forest-900 hover:text-terracotta-700"
                          >
                            <span>{node.officialContact.website}</span>
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                        {node.officialContact.helpline && (
                          <a
                            href={`tel:${node.officialContact.helpline}`}
                            className="inline-flex items-center gap-1 font-bold text-status-verified"
                          >
                            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{node.officialContact.helpline}</span>
                          </a>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
