import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { fetchHeritageArticle } from '../../api/apiClient';
import { PageHeader } from '../../components/ui/PageHeader';
import { HeritageHubNav } from '../../components/HeritageHubNav';
import { StatusPill } from '../../components/StatusPill';

export function HeritageDetailPage() {
  const { slug } = useParams();
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';

  const {
    data: item,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['heritage-article', slug],
    queryFn: () => fetchHeritageArticle(slug),
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl border border-sand-200 bg-surface" />
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-base font-bold text-forest-900">{t('heritage.notFound')}</p>
        <Link
          to="/heritage"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('heritage.backToMuseum')}
        </Link>
      </div>
    );
  }

  const title = isTe && item.title.te ? item.title.te : item.title.en;
  const summary = isTe && item.summary.te ? item.summary.te : item.summary.en;
  const body = isTe && item.body?.te ? item.body.te : item.body?.en;
  const etiquette =
    isTe && item.etiquetteNotes?.te ? item.etiquetteNotes.te : item.etiquetteNotes?.en;

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={summary}
        status={item.verification?.status || 'pending_verification'}
        breadcrumb={t('heritage.nav.museum')}
      />
      <HeritageHubNav />

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          to="/heritage"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-900 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('heritage.backToMuseum')}
        </Link>

        {/* Separated Status Badges: Source Verification vs Cultural Consent vs Scope */}
        <div className="grid gap-3 rounded-2xl border border-sand-200 bg-surface p-5 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
              {t('heritage.detail.scope')}
            </p>
            <p className="mt-1 text-sm font-bold text-forest-900">{item.scopeLevel}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
              {t('heritage.detail.sourceVerification')}
            </p>
            <div className="mt-1">
              <StatusPill status={item.verification?.status || 'pending_verification'} />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500">
              {t('heritage.consentLabel')}
            </p>
            <p className="mt-1 text-sm font-bold text-forest-900">
              {t(`heritage.consent.${item.culturalConsentStatus}`)}
            </p>
          </div>
        </div>

        {body && (
          <article className="rounded-2xl border border-sand-200 bg-surface p-6 text-sm leading-relaxed text-ink-700 sm:text-base">
            <p>{body}</p>
          </article>
        )}

        {etiquette && (
          <section className="rounded-2xl border border-gold-600/30 bg-gold-100/40 p-5 text-sm">
            <h2 className="inline-flex items-center gap-2 font-bold text-forest-900">
              <ShieldCheck className="h-4 w-4 text-gold-700" aria-hidden="true" />
              {t('heritage.detail.etiquette')}
            </h2>
            <p className="mt-1.5 leading-relaxed text-ink-700">{etiquette}</p>
          </section>
        )}

        {item.sourceReferences?.length > 0 && (
          <section className="rounded-2xl border border-sand-200 bg-surface p-5">
            <h2 className="text-sm font-bold text-forest-900">{t('heritage.detail.sources')}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {item.sourceReferences.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-forest-700 hover:underline"
                  >
                    <span>{s.title}</span>
                    {s.publisher && <span className="text-xs text-ink-500">({s.publisher})</span>}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
