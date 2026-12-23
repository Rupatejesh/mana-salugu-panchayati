import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  Globe,
  Menu,
  Search,
  WifiOff,
  X,
  Contrast,
  EyeOff,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAccessibility } from '../context/useAccessibility';
import { useAuth } from '../context/useAuth';
import { fetchUnreadCount } from '../api/apiClient';
import { BackendStatusBadge } from './BackendStatusBadge';
import { AnthemPlayer } from './AnthemPlayer';
import { GrandLaunchWelcome, REPLAY_LAUNCH_EVENT } from './GrandLaunchWelcome';
import { AiAssistantLauncher } from './AiAssistantLauncher';

const NAV_ITEMS = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/about', key: 'nav.about' },
  { to: '/wards', key: 'nav.wards' },
  { to: '/rights', key: 'nav.rights' },
  { to: '/schemes', key: 'nav.schemes' },
  { to: '/development', key: 'nav.development' },
  { to: '/heritage', key: 'nav.heritage' },
  { to: '/emergency', key: 'nav.emergency' },
];

export function AppShell() {
  const { t, i18n } = useTranslation();
  const {
    decreaseFont,
    resetFont,
    increaseFont,
    highContrast,
    toggleContrast,
    reduceMotion,
    toggleMotion,
    lowBandwidth,
    toggleLowBandwidth,
  } = useAccessibility();
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const label =
      pathname === '/'
        ? 'Home'
        : pathname
            .replace(/^\//, '')
            .split('/')[0]
            .replace(/-/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase());
    document.title =
      pathname === '/'
        ? 'SALUGU 360° — Every Home. Every Voice. Every Ward.'
        : `${label} | SALUGU 360°`;

    // Enforce explicit meta robots noindex on private/auth/admin routes (defense-in-depth with server headers & RBAC).
    const isPrivate =
      /^\/(admin|portal|ward-admin|notifications|login|register|forgot-password|reset-password)(\/|$)/.test(
        pathname
      );
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', isPrivate ? 'noindex, nofollow' : 'index, follow');
  }, [pathname]);

  const unreadQ = useQuery({
    queryKey: ['unread-count'],
    queryFn: fetchUnreadCount,
    enabled: isAuthenticated,
    staleTime: 30000,
    retry: false,
  });
  const unreadCount = unreadQ.data?.unreadCount || 0;

  const isTelugu = i18n.language === 'te';
  const toggleLanguage = () => i18n.changeLanguage(isTelugu ? 'en' : 'te');

  return (
    <div className="flex min-h-screen flex-col bg-ivory-50 text-ink-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-sm focus:text-ivory-50"
      >
        {t('a11y.skipToMain')}
      </a>

      {/* Top Independent Notice & Accessibility Strip */}
      <div className="border-b border-forest-800 bg-forest-950 text-ivory-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
          <p className="inline-flex items-center gap-1.5 text-ivory-50/90">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-gold-100" aria-hidden="true" />
            <span>{t('banner.independent')}</span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center overflow-hidden rounded border border-ivory-50/20">
              <button
                type="button"
                onClick={decreaseFont}
                aria-label={t('a11y.textSmaller')}
                className="px-2 py-0.5 hover:bg-forest-800"
              >
                A-
              </button>
              <button
                type="button"
                onClick={resetFont}
                aria-label={t('a11y.textReset')}
                className="border-x border-ivory-50/20 px-2 py-0.5 hover:bg-forest-800"
              >
                A
              </button>
              <button
                type="button"
                onClick={increaseFont}
                aria-label={t('a11y.textLarger')}
                className="px-2 py-0.5 hover:bg-forest-800"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={toggleContrast}
              aria-pressed={highContrast}
              title={t('a11y.contrast')}
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 ${
                highContrast
                  ? 'border-gold-100 bg-gold-100 text-forest-950'
                  : 'border-ivory-50/20 hover:bg-forest-800'
              }`}
            >
              <Contrast className="h-3 w-3" aria-hidden="true" />
              <span className="hidden sm:inline">{t('a11y.contrast')}</span>
            </button>

            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={reduceMotion}
              title={t('a11y.motion')}
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 ${
                reduceMotion
                  ? 'border-gold-100 bg-gold-100 text-forest-950'
                  : 'border-ivory-50/20 hover:bg-forest-800'
              }`}
            >
              <EyeOff className="h-3 w-3" aria-hidden="true" />
              <span className="hidden md:inline">{t('a11y.motion')}</span>
            </button>

            <button
              type="button"
              onClick={toggleLowBandwidth}
              aria-pressed={lowBandwidth}
              title={isTelugu ? 'తక్కువ డేటా మోడ్' : 'Low Data Mode'}
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 ${
                lowBandwidth
                  ? 'border-gold-100 bg-gold-100 text-forest-950'
                  : 'border-ivory-50/20 hover:bg-forest-800'
              }`}
            >
              <WifiOff className="h-3 w-3" aria-hidden="true" />
              <span className="hidden lg:inline">{isTelugu ? 'తక్కువ డేటా' : 'Low Data'}</span>
            </button>

            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 rounded bg-forest-700 px-2.5 py-0.5 font-semibold text-ivory-50 hover:bg-forest-800"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isTelugu ? 'English' : 'తెలుగు'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-sand-200 bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <img
              src="/brand/salugu-logo-primary.svg"
              alt=""
              aria-hidden="true"
              className="h-10 w-10 rounded-full shadow-sm"
            />
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-forest-900">
                {t('brand.name')}
              </span>
              <span className="hidden text-xs text-ink-600 sm:block">{t('brand.tagline')}</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-forest-100 text-forest-900'
                      : 'text-ink-700 hover:bg-sand-100 hover:text-forest-900'
                  }`
                }
              >
                {t(item.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden 2xl:block">
              <BackendStatusBadge />
            </div>

            <Link
              to="/search"
              aria-label={t('search.button')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sand-200 bg-surface text-forest-900 transition hover:bg-sand-100"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>

            {isAuthenticated && (
              <Link
                to="/notifications"
                aria-label={t('notifications.title')}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sand-200 bg-surface text-forest-900 transition hover:bg-sand-100"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}

            <Link
              to={isAuthenticated ? '/portal' : '/login'}
              className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg border border-sand-200 bg-surface px-3 py-2 text-sm font-semibold text-forest-900 transition hover:bg-sand-100 sm:inline-flex"
            >
              <UserCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isAuthenticated ? t('nav.portal') : t('nav.signIn')}</span>
            </Link>

            <Link
              to="/grievances"
              className="hidden whitespace-nowrap rounded-lg bg-terracotta-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-terracotta-700 sm:inline-flex"
            >
              {t('nav.reportIssue')}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={t('nav.menu')}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sand-200 text-forest-900 hover:bg-sand-100 xl:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-sand-200 bg-surface px-4 py-4 xl:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'bg-forest-100 text-forest-900' : 'text-ink-700 hover:bg-sand-100'
                    }`
                  }
                >
                  {t(item.key)}
                </NavLink>
              ))}
              <Link
                to={isAuthenticated ? '/portal' : '/login'}
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-sand-200 bg-surface px-4 py-2.5 text-sm font-semibold text-forest-900"
              >
                <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isAuthenticated ? t('nav.portal') : t('nav.signIn')}</span>
              </Link>
              <Link
                to="/grievances"
                onClick={() => setMobileOpen(false)}
                className="mt-1.5 rounded-lg bg-terracotta-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                {t('nav.reportIssue')}
              </Link>
              <div className="mt-3 pt-3 border-t border-sand-200">
                <BackendStatusBadge />
              </div>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-sand-200 bg-forest-950 text-ivory-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-xl">
              <div className="flex items-center gap-3">
                <img
                  src="/brand/salugu-logo-light.svg"
                  alt=""
                  aria-hidden="true"
                  className="h-11 w-11 rounded-full"
                />
                <div>
                  <p className="text-lg font-bold tracking-tight text-gold-100">
                    {t('brand.name')}
                  </p>
                  <p className="text-sm text-ivory-50/85">{t('brand.secondary')}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ivory-50/75">
                {t('footer.disclaimer')}
              </p>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ivory-50/90">
              <Link to="/about" className="hover:text-gold-100 hover:underline">
                {t('nav.about')}
              </Link>
              <Link to="/profile" className="hover:text-gold-100 hover:underline">
                {t('nav.profile')}
              </Link>
              <Link to="/demographics" className="hover:text-gold-100 hover:underline">
                {t('nav.demographics')}
              </Link>
              <Link to="/gram-sabha" className="hover:text-gold-100 hover:underline">
                {t('nav.gramSabha')}
              </Link>
              <Link to="/education" className="hover:text-gold-100 hover:underline">
                {t('community.footerLink')}
              </Link>
              <Link to="/heritage" className="hover:text-gold-100 hover:underline">
                {t('heritage.nav.museum')}
              </Link>
              <Link to="/tourism" className="hover:text-gold-100 hover:underline">
                {t('heritage.nav.tourism')}
              </Link>
              <Link to="/gallery" className="hover:text-gold-100 hover:underline">
                {t('heritage.nav.gallery')}
              </Link>
              <Link to="/community-media" className="hover:text-gold-100 hover:underline">
                {isTelugu ? 'గ్రామ మీడియా' : 'Community Media'}
              </Link>
              <Link to="/connect" className="hover:text-gold-100 hover:underline">
                {isTelugu ? 'సలుగు కనెక్ట్' : 'Salugu Connect'}
              </Link>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event(REPLAY_LAUNCH_EVENT))}
                className="hover:text-gold-100 hover:underline"
              >
                {isTelugu ? 'పరిచయం చూడండి' : 'Replay Intro'}
              </button>
              <Link to="/map" className="hover:text-gold-100 hover:underline">
                {t('heritage.nav.map')}
              </Link>
              <Link to="/search" className="hover:text-gold-100 hover:underline">
                {t('search.button')}
              </Link>
              <Link to="/ai-assistant" className="hover:text-gold-100 hover:underline">
                {t('ai.launcherShort')}
              </Link>
              <Link to="/data-sources" className="hover:text-gold-100 hover:underline">
                {t('footer.dataSources')}
              </Link>
              <Link to="/privacy" className="hover:text-gold-100 hover:underline">
                {t('footer.privacy')}
              </Link>
              <Link to="/terms" className="hover:text-gold-100 hover:underline">
                {t('footer.terms')}
              </Link>
              <Link to="/accessibility" className="hover:text-gold-100 hover:underline">
                {t('footer.accessibility')}
              </Link>
              <Link to="/disclaimer" className="hover:text-gold-100 hover:underline">
                {t('footer.disclaimerLink')}
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-forest-800 pt-5 text-xs text-ivory-50/70">
            <p>{t('footer.copyright')}</p>
            <BackendStatusBadge />
          </div>
        </div>
      </footer>
      <AiAssistantLauncher />
      <AnthemPlayer />
      <GrandLaunchWelcome />
    </div>
  );
}
