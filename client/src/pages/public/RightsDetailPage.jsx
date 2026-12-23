import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ExternalLink,
  FileCheck2,
  PhoneCall,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { fetchLegalArticle } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';

export function RightsDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';

  const {
    data: article,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['legal-article', slug],
    queryFn: () => fetchLegalArticle(slug),
    retry: 1,
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6" aria-busy="true">
        <div className="h-64 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
      </div>
    );
  }

  if (isError || !article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-extrabold text-forest-900">{t('rights.notFound')}</h1>
        <Link
          to="/rights"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t('rights.backToCentre')}</span>
        </Link>
      </div>
    );
  }

  const isVerified = article.verification?.status === 'verified';
  const pick = (obj) => (isTe ? obj?.te || obj?.en || '' : obj?.en || '');

  return (
    <div>
      <PageHeader
        title={pick(article.title)}
        subtitle={article.statutoryRef}
        breadcrumbs={[{ label: t('nav.rights'), to: '/rights' }, { label: pick(article.title) }]}
      />

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/rights"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:text-terracotta-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('rights.backToCentre')}</span>
          </Link>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isVerified
                ? 'border border-status-verified/30 bg-forest-100 text-status-verified'
                : 'border border-status-pending/40 bg-gold-100/80 text-ink-900'
            }`}
          >
            {isVerified ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isVerified ? t('rights.statusVerified') : t('rights.statusPending')}</span>
          </span>
        </div>

        {/* Educational Legal Disclaimer */}
        <p className="flex items-start gap-2.5 rounded-xl border border-status-pending/40 bg-gold-100/50 p-4 text-xs leading-relaxed text-ink-900">
          <Scale className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-700" aria-hidden="true" />
          <span>{t('rights.disclaimer')}</span>
        </p>

        {/* Quick Metadata Grid */}
        <div className="grid gap-3 rounded-2xl border border-sand-200 bg-surface p-5 text-xs sm:grid-cols-3 shadow-card">
          <div>
            <p className="font-bold text-ink-600">{t('rights.detail.jurisdiction')}</p>
            <p className="mt-1 text-ink-900">{article.jurisdiction}</p>
          </div>
          <div>
            <p className="font-bold text-ink-600">{t('rights.detail.commencement')}</p>
            <p className="mt-1 text-ink-900">{article.commencementDate || '—'}</p>
          </div>
          <div>
            <p className="font-bold text-ink-600">{t('rights.detail.amendments')}</p>
            <p className="mt-1 text-ink-900">{article.amendmentStatus || '—'}</p>
          </div>
        </div>

        {/* Simple Explanation */}
        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
          <h2 className="text-lg font-extrabold text-forest-900">
            {t('rights.detail.explanation')}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-800">
            {pick(article.simpleExplanation)}
          </p>

          {pick(article.practicalExample) && (
            <div className="mt-5 rounded-xl border border-forest-700/20 bg-ivory-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-forest-900">
                {t('rights.detail.practicalExample')}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                {pick(article.practicalExample)}
              </p>
            </div>
          )}
        </section>

        {/* Historical Timeline (e.g., 1959 -> 1970 -> 1997) */}
        {article.timeline?.length > 0 && (
          <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-forest-900">
              <Calendar className="h-5 w-5 text-terracotta-700" aria-hidden="true" />
              <span>{t('rights.detail.timeline')}</span>
            </h2>
            <ol className="mt-4 space-y-3 border-l-2 border-terracotta-600/40 pl-5">
              {article.timeline.map((step) => (
                <li key={step.year} className="relative">
                  <span className="font-mono text-sm font-extrabold text-terracotta-700">
                    {step.year}
                  </span>
                  <p className="mt-0.5 text-sm text-ink-800">{pick(step.label)}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Applicability & Limitations */}
        <div className="grid gap-5 sm:grid-cols-2">
          <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-base font-extrabold text-forest-900">
              {t('rights.detail.applicability')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              {pick(article.applicability)}
            </p>
          </section>
          <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="inline-flex items-center gap-1.5 text-base font-extrabold text-terracotta-700">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t('rights.detail.limitations')}</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              {pick(article.limitations) || t('rights.disclaimer')}
            </p>
          </section>
        </div>

        {/* Authority & Documents */}
        <section className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
          <h2 className="text-lg font-extrabold text-forest-900">{t('rights.detail.authority')}</h2>
          <p className="text-sm leading-relaxed text-ink-800">
            {pick(article.authorityToApproach) || article.responsibleInstitution}
          </p>

          {article.documentsMayBeRequired?.length > 0 && (
            <div className="border-t border-sand-200 pt-4">
              <h3 className="text-sm font-bold text-forest-900">
                {t('rights.detail.documentsLabel')}
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-700">
                {article.documentsMayBeRequired.map((doc, idx) => (
                  <li key={idx}>{pick(doc)}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-forest-100/70 p-4">
            <p className="text-xs font-semibold text-forest-900">
              {t('rights.detail.freeAidNote')}
            </p>
            <a
              href="tel:15100"
              className="inline-flex items-center gap-1.5 rounded-lg bg-forest-900 px-3.5 py-2 text-xs font-bold text-ivory-50"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              <span>15100</span>
            </a>
          </div>
        </section>

        {/* Illustrative Case Studies */}
        {article.caseStudies?.length > 0 && (
          <section className="space-y-4 rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-lg font-extrabold text-forest-900">
              {t('rights.detail.caseStudies')}
            </h2>
            {article.caseStudies.map((cs, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-sand-200 bg-ivory-50 p-4"
              >
                <span className="inline-block rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-bold text-ink-900">
                  {t('rights.detail.illustrativeBadge')}
                </span>
                <h3 className="text-sm font-extrabold text-forest-900">{pick(cs.title)}</h3>
                <p className="text-sm text-ink-700">{pick(cs.scenario)}</p>
                <p className="text-xs font-semibold text-forest-900">
                  {pick(cs.awarenessTakeaway)}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Expandable FAQs */}
        {article.faqs?.length > 0 && (
          <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            <h2 className="text-lg font-extrabold text-forest-900">{t('rights.detail.faqs')}</h2>
            <div className="mt-4 space-y-2.5">
              {article.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  className="rounded-xl border border-sand-200 bg-ivory-50 p-4 group"
                >
                  <summary className="cursor-pointer text-sm font-bold text-forest-900">
                    {pick(faq.question)}
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">{pick(faq.answer)}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Official Primary Sources */}
        <section className="rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
          <h2 className="text-lg font-extrabold text-forest-900">{t('rights.detail.sources')}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {article.sources?.map((src) => (
              <a
                key={src.id}
                href={src.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col justify-between rounded-xl border border-sand-200 bg-ivory-50 p-4 transition hover:border-forest-700"
              >
                <div>
                  <p className="text-sm font-bold text-forest-900">{src.title}</p>
                  <p className="mt-1 text-xs text-ink-600">{src.publisher}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-terracotta-700">
                  {t('rights.sources.openOfficial')}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
          {article.verification?.reviewNotes && (
            <p className="mt-4 text-xs text-ink-600">{article.verification.reviewNotes}</p>
          )}
        </section>

        {/* Related Rights */}
        {article.relatedSlugs?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="self-center text-xs font-bold text-ink-600">
              {t('rights.detail.related')}:
            </span>
            {article.relatedSlugs.map((rs) => (
              <Link
                key={rs}
                to={`/rights/${rs}`}
                className="rounded-full border border-sand-200 bg-surface px-3 py-1 text-xs font-semibold text-forest-900 hover:bg-forest-100"
              >
                {rs.replace(/-/g, ' ')}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
