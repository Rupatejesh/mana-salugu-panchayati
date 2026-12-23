import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { StatusPill } from '../StatusPill';

/**
 * Reusable editorial page header with an artistic Eastern Ghats contour SVG motif.
 * Strictly illustrative — NOT a geographic map of Salugu.
 */
export function PageHeader({ title, subtitle, status = null, breadcrumb = null }) {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden border-b border-sand-200 bg-forest-900 text-ivory-50">
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-20"
      >
        <path
          d="M0,130 C160,60 320,150 520,90 C700,35 880,120 1200,55 L1200,180 L0,180 Z"
          fill="#9a7426"
        />
        <path
          d="M0,155 C200,95 420,165 650,115 C840,75 1020,145 1200,95 L1200,180 L0,180 Z"
          fill="#b84a2d"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-1.5 text-xs text-ivory-50/80"
        >
          <Link to="/" className="hover:text-gold-100 hover:underline">
            {t('nav.home')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-gold-100">{breadcrumb || title}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-ivory-50 sm:text-4xl">
            {title}
          </h1>
          {status && <StatusPill status={status} />}
        </div>

        {subtitle && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ivory-50/85 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
