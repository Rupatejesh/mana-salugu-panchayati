import { useTranslation } from 'react-i18next';
import { PageHeader } from '../../components/ui/PageHeader';

/**
 * Reusable structured editorial renderer for Privacy, Terms, Accessibility & Disclaimer pages.
 */
export function LegalInfoPage({ docKey }) {
  const { t } = useTranslation();
  const sections = t(`legalDocs.${docKey}.sections`, { returnObjects: true });
  const items = Array.isArray(sections) ? sections : [];

  return (
    <div>
      <PageHeader
        title={t(`legalDocs.${docKey}.title`)}
        subtitle={t(`legalDocs.${docKey}.subtitle`)}
      />

      <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
        <p className="text-xs font-medium text-ink-500">
          {t('legalDocs.lastUpdatedLabel')}: 2026-12-22
        </p>

        {items.map((sec) => (
          <section
            key={sec.heading}
            className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-soft"
          >
            <h2 className="text-base font-bold text-forest-900">{sec.heading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-700">{sec.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
