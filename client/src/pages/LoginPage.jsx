import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { getApiErrorMessage } from '../api/apiClient';
import { Button } from '../components/ui/Button';
import { FormField } from '../components/ui/FormField';

const INPUT_CLS =
  'w-full rounded-lg border border-sand-200 bg-surface px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500 focus:border-forest-700 focus:outline-none';

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const schema = z.object({
    email: z.string().trim().email(t('auth.validation.email')),
    password: z.string().min(1, t('auth.validation.passwordRequired')),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      const next = location.state?.from || '/portal';
      navigate(next, { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, t('auth.errors.loginFailed')));
    }
  };

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-900">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-forest-900">{t('auth.loginTitle')}</h1>
            <p className="text-xs text-ink-600">{t('auth.loginSubtitle')}</p>
          </div>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-status-danger/30 bg-terracotta-100 px-3.5 py-2.5 text-sm font-medium text-status-danger"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <FormField
            id="login-email"
            label={t('auth.emailLabel')}
            error={errors.email?.message}
            required
          >
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              placeholder="name@example.com"
              className={INPUT_CLS}
              {...register('email')}
            />
          </FormField>

          <FormField
            id="login-password"
            label={t('auth.passwordLabel')}
            error={errors.password?.message}
            required
          >
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                className={`${INPUT_CLS} pr-10`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                className="absolute inset-y-0 right-1 inline-flex w-9 items-center justify-center rounded-md text-ink-600 hover:text-forest-900"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          <Button type="submit" loading={isSubmitting} className="w-full">
            {t('auth.loginButton')}
          </Button>
        </form>

        <p className="mt-3 text-right text-xs">
          <Link
            to="/forgot-password"
            className="font-medium text-forest-900 underline underline-offset-2"
          >
            {t('auth.forgotLink')}
          </Link>
        </p>

        <p className="mt-5 flex items-start gap-2 rounded-lg bg-ivory-50 p-3 text-xs text-ink-600 border border-sand-200">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-status-verified"
            aria-hidden="true"
          />
          <span>{t('auth.securityNote')}</span>
        </p>

        <p className="mt-5 text-center text-sm text-ink-600">
          {t('auth.noAccount')}{' '}
          <Link
            to="/register"
            className="font-semibold text-forest-900 underline underline-offset-2"
          >
            {t('auth.registerLink')}
          </Link>
        </p>
      </div>
    </section>
  );
}
