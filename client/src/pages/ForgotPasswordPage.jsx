import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { KeyRound, CheckCircle2 } from 'lucide-react';
import { forgotPassword, getApiErrorMessage } from '../api/apiClient';
import { Button } from '../components/ui/Button';
import { FormField } from '../components/ui/FormField';

const INPUT_CLS =
  'w-full rounded-lg border border-sand-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none';

export function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  const schema = z.object({
    email: z.string().trim().email(t('auth.validation.email')),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '' },
  });

  const onSubmit = async ({ email }) => {
    setServerError('');
    try {
      await forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setServerError(getApiErrorMessage(err, t('auth.errors.resetRequestFailed')));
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
            <h1 className="text-xl font-extrabold text-forest-900">{t('auth.forgotTitle')}</h1>
            <p className="text-xs text-ink-600">{t('auth.forgotSubtitle')}</p>
          </div>
        </div>

        {submitted ? (
          <div className="mt-6 space-y-4">
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg border border-status-verified/30 bg-forest-100 px-3.5 py-3 text-sm text-status-verified"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t('auth.forgotAccepted')}</span>
            </p>
            <Link
              to="/reset-password"
              className="inline-flex w-full justify-center rounded-lg bg-forest-900 px-4 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-700"
            >
              {t('auth.goToReset')}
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
              id="forgot-email"
              label={t('auth.emailLabel')}
              error={errors.email?.message}
              required
            >
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                className={INPUT_CLS}
                {...register('email')}
              />
            </FormField>

            <Button type="submit" loading={isSubmitting} className="w-full">
              {t('auth.forgotButton')}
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
