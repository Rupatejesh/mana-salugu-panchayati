import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { LogOut, Shield, Trash2, UserCheck, CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getApiErrorMessage } from '../api/apiClient';
import { Button } from '../components/ui/Button';
import { FormField } from '../components/ui/FormField';

const INPUT_CLS =
  'w-full rounded-lg border border-sand-200 bg-surface px-3.5 py-2 text-sm text-ink-900 focus:border-forest-700 focus:outline-none';

export function PortalPage() {
  const { t, i18n } = useTranslation();
  const { user, logout, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isTe = i18n.language === 'te';
  const roleLabel = user?.role?.name
    ? isTe
      ? user.role.name.te || user.role.name.en
      : user.role.name.en
    : user?.role?.key;

  const schema = z.object({
    fullName: z.string().trim().min(2, t('auth.validation.nameMin')).max(120),
    phone: z
      .string()
      .trim()
      .max(20)
      .regex(/^[+\d\s-]*$/, t('auth.validation.phone'))
      .optional(),
    preferredLang: z.enum(['te', 'en']),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      preferredLang: user?.preferredLang || 'te',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        fullName: user.fullName || '',
        phone: user.phone || '',
        preferredLang: user.preferredLang || 'te',
      });
    }
  }, [user, reset]);

  const onSaveProfile = async (values) => {
    setFeedback({ type: '', text: '' });
    try {
      const updated = await updateProfile(values);
      if (updated?.preferredLang && updated.preferredLang !== i18n.language) {
        await i18n.changeLanguage(updated.preferredLang);
      }
      setFeedback({ type: 'ok', text: t('portal.profileSaved') });
    } catch (err) {
      setFeedback({ type: 'err', text: getApiErrorMessage(err, t('portal.prefsError')) });
    }
  };

  const handleToggleEmailUpdates = async () => {
    setBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      await updateProfile({ emailUpdates: !user?.consent?.emailUpdates });
      setFeedback({ type: 'ok', text: t('portal.prefsSaved') });
    } catch (err) {
      setFeedback({ type: 'err', text: getApiErrorMessage(err, t('portal.prefsError')) });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    navigate('/', { replace: true });
    await logout();
  };

  const handleDelete = async () => {
    setBusy(true);
    setFeedback({ type: '', text: '' });
    try {
      await deleteAccount();
      navigate('/', { replace: true });
    } catch (err) {
      setFeedback({ type: 'err', text: getApiErrorMessage(err, t('portal.deleteError')) });
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-100 px-3 py-1 text-xs font-semibold text-forest-900">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {roleLabel}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-forest-900 sm:text-3xl">
            {`${t('portal.welcome')}, ${user?.fullName || ''}`}
          </h1>
          <p className="mt-1 text-sm text-ink-600">{user?.email}</p>
        </div>

        <Button variant="secondary" onClick={handleLogout} loading={busy}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{t('portal.logout')}</span>
        </Button>
      </div>

      {feedback.text && (
        <div
          role={feedback.type === 'err' ? 'alert' : 'status'}
          className={`mt-5 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium ${
            feedback.type === 'err'
              ? 'border-status-danger/30 bg-terracotta-100 text-status-danger'
              : 'border-status-verified/30 bg-forest-100 text-status-verified'
          }`}
        >
          {feedback.type === 'ok' && (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {/* Editable Profile Form */}
        <form
          onSubmit={handleSubmit(onSaveProfile)}
          className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card"
          noValidate
        >
          <h2 className="text-base font-bold text-forest-900">{t('portal.editProfileTitle')}</h2>

          <FormField
            id="portal-name"
            label={t('auth.fullNameLabel')}
            error={errors.fullName?.message}
            required
          >
            <input id="portal-name" type="text" className={INPUT_CLS} {...register('fullName')} />
          </FormField>

          <FormField id="portal-phone" label={t('auth.phoneLabel')} error={errors.phone?.message}>
            <input id="portal-phone" type="tel" className={INPUT_CLS} {...register('phone')} />
          </FormField>

          <FormField id="portal-lang" label={t('portal.langLabel')}>
            <select id="portal-lang" className={INPUT_CLS} {...register('preferredLang')}>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="en">English</option>
            </select>
          </FormField>

          <Button type="submit" loading={isSubmitting} disabled={!isDirty && !isSubmitting}>
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{t('portal.saveBtn')}</span>
          </Button>
        </form>

        {/* Account Summary + DPDP Controls */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-base font-bold text-forest-900">{t('portal.accountDetails')}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-2 border-b border-sand-200 pb-2">
                <dt className="text-ink-600">{t('portal.roleLabel')}</dt>
                <dd className="font-semibold text-forest-900">{roleLabel}</dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-sand-200 pb-2">
                <dt className="text-ink-600">{t('portal.permissionsCount')}</dt>
                <dd className="font-semibold text-forest-900">
                  {user?.role?.permissions?.length ?? 0}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-600">{t('portal.assignedWardsLabel')}</dt>
                <dd className="font-semibold text-forest-900">
                  {user?.assignedWardIds?.length ?? 0}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-forest-900">
              <Shield className="h-4 w-4 text-status-verified" aria-hidden="true" />
              <span>{t('portal.privacyTitle')}</span>
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-600">{t('portal.privacyDesc')}</p>

            <label className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-sand-200 bg-ivory-50 px-3.5 py-2.5 text-sm">
              <span>{t('auth.emailUpdatesConsent')}</span>
              <input
                type="checkbox"
                checked={Boolean(user?.consent?.emailUpdates)}
                onChange={handleToggleEmailUpdates}
                disabled={busy}
                className="h-4 w-4 accent-forest-900"
              />
            </label>

            <div className="mt-5 border-t border-sand-200 pt-4">
              {!confirmDelete ? (
                <Button
                  variant="danger"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full sm:w-auto"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t('portal.deleteBtn')}</span>
                </Button>
              ) : (
                <div className="space-y-2.5 rounded-lg border border-status-danger/30 bg-terracotta-100/70 p-3.5">
                  <p className="text-xs font-medium text-status-danger">
                    {t('portal.deleteConfirm')}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="danger" onClick={handleDelete} loading={busy}>
                      {t('portal.confirmDeleteYes')}
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => setConfirmDelete(false)}
                      disabled={busy}
                    >
                      {t('portal.cancel')}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-100/70 px-4 py-3 text-xs text-ink-600">
        <span>{t('portal.upcomingNote')}</span>
        {user?.role?.key && user.role.key !== 'citizen' && (
          <Link
            to="/admin"
            className="inline-flex shrink-0 items-center rounded-lg bg-forest-900 px-3 py-1.5 font-bold text-gold-100 hover:bg-forest-800"
          >
            {t('admin.openConsole')} →
          </Link>
        )}
      </div>
    </section>
  );
}
