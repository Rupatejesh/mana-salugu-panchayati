import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Eye, EyeOff, KeyRound } from 'lucide-react';
import { getApiErrorMessage, resetPassword } from '../api/apiClient';
import { Button } from '../components/ui/Button';
import { FormField } from '../components/ui/FormField';

const INPUT_CLS =
  'w-full rounded-lg border border-sand-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none';

export function ResetPasswordPage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState('');

  const schema = z.object({
    token: z.string().trim().min(24, t('auth.validation.tokenInvalid')),
    newPassword: z
      .string()
      .min(8, t('auth.validation.passwordMin'))
      .regex(/[A-Za-z]/, t('auth.validation.passwordStrength'))
      .regex(/\d/, t('auth.validation.passwordStrength')),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { token: params.get('token') || '', newPassword: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await resetPassword(values);
      setDone(true);
    } catch (err) {
      setServerError(getApiErrorMessage(err, t('auth.errors.resetFailed')));
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-900">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-forest-900">{t('auth.resetTitle')}</h1>
            <p className="text-xs text-ink-600">{t('auth.resetSubtitle')}</p>
          </div>
        </div>

        {done ? (
          <div className="mt-6 space-y-4">
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg border border-status-verified/30 bg-forest-100 px-3.5 py-3 text-sm text-status-verified"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('auth.resetSuccess')}</span>
            </p>
            <Link
              to="/login"
              className="inline-flex w-full justify-center rounded-lg bg-forest-900 px-4 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-700"
            >
              {t('auth.loginButton')}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            {serverError && (
              <div
                role="alert"
                className="rounded-lg border border-status-danger/30 bg-terracotta-100 px-3.5 py-2.5 text-sm font-medium text-status-danger"
              >
                {serverError}
              </div>
            )}

            <FormField
              id="reset-token"
              label={t('auth.tokenLabel')}
              error={errors.token?.message}
              required
            >
              <input
                id="reset-token"
                type="text"
                autoComplete="one-time-code"
                aria-invalid={Boolean(errors.token)}
                className={INPUT_CLS}
                {...register('token')}
              />
            </FormField>

            <FormField
              id="reset-password"
              label={t('auth.newPasswordLabel')}
              hint={t('auth.passwordHint')}
              error={errors.newPassword?.message}
              required
            >
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.newPassword)}
                  className={`${INPUT_CLS} pr-10`}
                  {...register('newPassword')}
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

            <Button type="submit" loading={isSubmitting} className="w-full">
              {t('auth.resetButton')}
            </Button>
          </form>
        )}

        <p className="mt-5 text-center text-sm text-ink-600">
          <Link to="/login" className="font-semibold text-forest-900 underline underline-offset-2">
            {t('auth.backToLogin')}
          </Link>
        </p>
      </div>
    </section>
  );
}
