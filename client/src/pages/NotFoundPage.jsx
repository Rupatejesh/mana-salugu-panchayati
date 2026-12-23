import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-bold tracking-widest text-terracotta-600">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-forest-900 sm:text-3xl">
        {t('notFound.title')}
      </h1>
      <p className="mt-3 text-sm text-ink-600">{t('notFound.desc')}</p>
      <Link
        to="/"
        className="mt-7 inline-flex rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-700"
      >
        {t('notFound.back')}
      </Link>
    </section>
  );
}
