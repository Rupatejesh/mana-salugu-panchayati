import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, UserPlus, Info } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getApiErrorMessage } from '../api/apiClient';
import { Button } from '../components/ui/Button';
import { FormField } from '../components/ui/FormField';

const INPUT_CLS =
  'w-full rounded-lg border border-sand-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none';

export function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const schema = z.object({
    fullName: z.string().trim().min(2, t('auth.validation.nameMin')).max(120),
    email: z.string().trim().email(t('auth.validation.email')),
    phone: z
      .string()
      .trim()
      .max(20)
      .regex(/^[+\d\s-]*$/, t('auth.validation.phone'))
      .optional(),
    password: z
      .string()
      .min(8, t('auth.validation.passwordMin'))
      .regex(/[A-Za-z]/, t('auth.validation.passwordStrength'))
      .regex(/\d/, t('auth.validation.passwordStrength')),
    privacyAccepted: z.boolean().refine((v) => v === true, t('auth.validation.privacyRequired')),
    emailUpdates: z.boolean().optional(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      privacyAccepted: false,
      emailUpdates: false,
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerAccount({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone || '',
        password: values.password,
        preferredLang: i18n.language === 'en' ? 'en' : 'te',
        privacyAccepted: values.privacyAccepted,
        emailUpdates: Boolean(values.emailUpdates),
      });
      navigate('/portal', { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, t('auth.errors.registerFailed')));
    }
  };

  return (
    <section className="mx-auto max-w-lg px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-900">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-forest-900">{t('auth.registerTitle')}</h1>
            <p className="text-xs text-ink-600">{t('auth.registerSubtitle')}</p>
          </div>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-lg border border-status-info/25 bg-forest-100/60 p-3 text-xs text-ink-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-status-info" aria-hidden="true" />
          <span>{t('auth.citizenRoleNotice')}</span>
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-status-danger/30 bg-terracotta-100 px-3.5 py-2.5 text-sm font-medium text-status-danger"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <FormField
            id="reg-name"
            label={t('auth.fullNameLabel')}
            error={errors.fullName?.message}
            required
          >
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'reg-name-error' : undefined}
              className={INPUT_CLS}
              {...register('fullName')}
            />
          </FormField>

          <FormField
            id="reg-email"
            label={t('auth.emailLabel')}
            error={errors.email?.message}
            required
          >
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'reg-email-error' : undefined}
              placeholder="name@example.com"
              className={INPUT_CLS}
              {...register('email')}
            />
          </FormField>

          <FormField
            id="reg-phone"
            label={t('auth.phoneLabel')}
            hint={t('auth.phoneHint')}
            error={errors.phone?.message}
          >
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              className={INPUT_CLS}
              {...register('phone')}
            />
          </FormField>

          <FormField
            id="reg-password"
            label={t('auth.passwordLabel')}
            hint={t('auth.passwordHint')}
            error={errors.password?.message}
            required
          >
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'reg-password-error' : 'reg-password-hint'}
                className={`${INPUT_CLS} pr-10`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                className="absolute inset-y-0 right-2.5 inline-flex items-center text-ink-600 hover:text-forest-900"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          {/* Unbundled DPDP Act 2023 Consent Checkboxes */}
          <div className="space-y-3 rounded-xl border border-sand-200 bg-ivory-50 p-4">
            <label className="flex items-start gap-2.5 text-xs text-ink-700">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-sand-200 accent-forest-900"
                {...register('privacyAccepted')}
              />
              <span>
                {t('auth.privacyConsentPrefix')}{' '}
                <Link to="/privacy" className="font-semibold text-forest-900 underline">
                  {t('footer.privacy')}
                </Link>
                .
              </span>
            </label>
            {errors.privacyAccepted?.message && (
              <p role="alert" className="text-xs font-medium text-status-danger">
                {errors.privacyAccepted.message}
              </p>
            )}

            <label className="flex items-start gap-2.5 text-xs text-ink-600">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-sand-200 accent-forest-900"
                {...register('emailUpdates')}
              />
              <span>{t('auth.emailUpdatesConsent')}</span>
            </label>
          </div>

          <Button type="submit" loading={isSubmitting} className="w-full">
            {t('auth.registerButton')}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-ink-600">
          {t('auth.haveAccount')}{' '}
          <Link to="/login" className="font-semibold text-forest-900 underline underline-offset-2">
            {t('auth.loginLink')}
          </Link>
        </p>
      </div>
    </section>
  );
}
