import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  Camera,
  FileText,
  GraduationCap,
  Hammer,
  HeartPulse,
  Landmark,
  Map,
  MapPin,
  Megaphone,
  PhoneCall,
  PlayCircle,
  Scale,
  Search,
  Sparkles,
  Sprout,
  Video,
} from 'lucide-react';
import { fetchPanchayatProfile } from '../api/apiClient';
import { BackendStatusBadge } from '../components/BackendStatusBadge';
import { StatusPill } from '../components/StatusPill';
import { AnthemSection } from '../components/AnthemSection';
import { REPLAY_LAUNCH_EVENT } from '../components/GrandLaunchWelcome';
import { useAccessibility } from '../context/useAccessibility';

const GOVERNANCE_SERVICES = [
  {
    to: '/grievances',
    titleEn: 'Smart Grievances',
    titleTe: 'పౌర ఫిర్యాదులు',
    descEn: 'Submit & track local issues privately',
    descTe: 'సమస్యలను గోప్యంగా నమోదు చేసి ట్రాక్ చేయండి',
    tone: 'bg-terracotta-100 text-terracotta-700',
    Icon: Megaphone,
  },
  {
    to: '/schemes',
    titleEn: 'Schemes & Services',
    titleTe: 'పథకాలు & సేవలు',
    descEn: '18 categories · 15 verified portals',
    descTe: '18 వర్గాలు · 15 అధికారిక పోర్టళ్లు',
    tone: 'bg-forest-100 text-forest-900',
    Icon: FileText,
  },
  {
    to: '/gram-sabha',
    titleEn: 'Gram Sabha Centre',
    titleTe: 'గ్రామ సభ కేంద్రం',
    descEn: 'Notices, GPDP & citizen proposals',
    descTe: 'సమావేశాలు, GPDP & పౌర సూచనలు',
    tone: 'bg-gold-100 text-gold-700',
    Icon: Landmark,
  },
  {
    to: '/rights',
    titleEn: 'Tribal Rights & 1/70',
    titleTe: 'గిరిజన హక్కులు & 1/70',
    descEn: 'PESA, FRA, Constitution & legal aid',
    descTe: 'PESA, FRA, రాజ్యాంగం & న్యాయ సహాయం',
    tone: 'bg-forest-100 text-forest-900',
    Icon: Scale,
  },
  {
    to: '/transparency',
    titleEn: 'Development & Finance',
    titleTe: 'అభివృద్ధి & పారదర్శకత',
    descEn: 'Exact paise ledger · zero fake totals',
    descTe: 'ఖచ్చితమైన లెక్కలు · నిజాయితీ సమాచారం',
    tone: 'bg-gold-100 text-gold-700',
    Icon: Hammer,
  },
  {
    to: '/wards',
    titleEn: 'Ward Directory',
    titleTe: 'వార్డుల డైరెక్టరీ',
    descEn: 'Local habitations (pending verification)',
    descTe: 'వార్డుల వివరాలు (ధృవీకరణలో ఉంది)',
    tone: 'bg-sand-200/70 text-forest-900',
    Icon: MapPin,
  },
  {
    to: '/community-media',
    titleEn: 'Community Media',
    titleTe: 'గ్రామ మీడియా వేదిక',
    descEn: 'Village photos, videos & memories',
    descTe: 'ఫోటోలు, వీడియోలు & గ్రామ జ్ఞాపకాలు',
    tone: 'bg-terracotta-100 text-terracotta-700',
    Icon: Camera,
  },
  {
    to: '/connect',
    titleEn: 'Salugu Connect',
    titleTe: 'సలుగు కనెక్ట్',
    descEn: 'Video/audio calls & appointments',
    descTe: 'వీడియో/ఆడియో కాల్స్ & సమావేశాలు',
    tone: 'bg-forest-100 text-forest-900',
    Icon: Video,
  },
  {
    to: '/map',
    titleEn: 'Interactive GIS Map',
    titleTe: 'మ్యాప్ & భౌగోళిక వివరాలు',
    descEn: 'OpenStreetMap regional exploration',
    descTe: 'ప్రాంతీయ మ్యాప్ వీక్షణ',
    tone: 'bg-sand-200/70 text-forest-900',
    Icon: Map,
  },
  {
    to: '/heritage',
    titleEn: 'Culture & Heritage',
    titleTe: 'సంస్కృతి & వారసత్వం',
    descEn: 'Digital museum, festivals & tourism',
    descTe: 'డిజిటల్ మ్యూజియం, ఉత్సవాలు & పర్యాటకం',
    tone: 'bg-gold-100 text-gold-700',
    Icon: BookOpen,
  },
  {
    to: '/ai-assistant',
    titleEn: 'Salugu AI Sahayakudu',
    titleTe: 'సలుగు AI సహాయకుడు',
    descEn: 'Grounded bilingual knowledge helper',
    descTe: 'తెలుగు & ఇంగ్లీష్ సహాయకుడు',
    tone: 'bg-forest-100 text-forest-900',
    Icon: Bot,
  },
  {
    to: '/emergency',
    titleEn: 'Emergency Helplines',
    titleTe: 'అత్యవసర నంబర్లు',
    descEn: '112 · 108 · 104 · 1098 · 181 · 15100',
    descTe: '112 · 108 · 104 · 1098 · 181 · 15100',
    tone: 'bg-terracotta-100 text-terracotta-700',
    Icon: PhoneCall,
  },
];

const COMMUNITY_PILLARS = [
  { to: '/education', en: 'Education & Scholarships', te: 'విద్య & స్కాలర్‌షిప్‌లు', Icon: GraduationCap },
  { to: '/agriculture', en: 'Coffee & Tribal Farming', te: 'కాఫీ & గిరిజన వ్యవసాయం', Icon: Sprout },
  { to: '/health', en: 'Public Health Awareness', te: 'ప్రజారోగ్య అవగాహన', Icon: HeartPulse },
  { to: '/search', en: 'Global Bilingual Search', te: 'ద్విభాషా శోధన', Icon: Search },
];

export function HomePage() {
  const { t, i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const { lowBandwidth } = useAccessibility();

  const {
    data: profile,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['public-panchayat'],
    queryFn: fetchPanchayatProfile,
    retry: 1,
    staleTime: 60000,
  });

  const pick = (localized) =>
    localized ? (isTe ? localized.te || localized.en : localized.en) : '—';

  return (
    <div>
      {/* Swarna-Panchayat-Inspired Original Editorial Hero */}
      <section className="relative overflow-hidden border-b border-sand-200 bg-forest-950 text-ivory-50">
        {!lowBandwidth && (
          <picture className="pointer-events-none absolute inset-0 h-full w-full">
            <source
              srcSet="/images/launch/eastern-ghats-hero-mist-mobile.webp 760w, /images/launch/eastern-ghats-hero-mist.webp 1440w"
              sizes="100vw"
              type="image/webp"
            />
            <img
              src="/images/launch/eastern-ghats-hero-mist.jpg"
              alt=""
              aria-hidden="true"
              width="1440"
              height="810"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover object-center opacity-55"
            />
          </picture>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-950/92 via-forest-900/78 to-forest-950/65"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-100/40 bg-forest-950/70 px-3 py-1 text-xs font-semibold text-gold-100">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isTe ? 'మన సలుగు పంచాయతీ • v1.0' : 'SALUGU 360° • Civic Hub'}</span>
                </span>
                <BackendStatusBadge />
              </div>

              <h1 className="mt-5 max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {isTe ? 'మన సలుగు పంచాయతీ' : t('home.heroTitle')}
              </h1>
              <p className="mt-2 text-base font-semibold text-gold-100 sm:text-lg">
                మన ఊరు • మన మూలాలు • మన భవిష్యత్తు
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ivory-50/90 sm:text-base">
                {t('home.heroSubtitle')}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/grievances"
                  className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-5 py-3 text-sm font-semibold text-white shadow transition hover:bg-terracotta-700"
                >
                  <span>{isTe ? 'ఫిర్యాదు నమోదు' : 'Report an Issue'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/schemes"
                  className="inline-flex items-center gap-2 rounded-xl bg-gold-100 px-5 py-3 text-sm font-bold text-forest-950 transition hover:bg-white"
                >
                  <span>{isTe ? 'పథకాలు చూడండి' : 'Explore Schemes'}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event(REPLAY_LAUNCH_EVENT))}
                  className="inline-flex items-center gap-2 rounded-xl border border-ivory-50/40 bg-forest-950/50 px-4 py-3 text-sm font-semibold text-ivory-50 transition hover:bg-forest-800"
                >
                  <PlayCircle className="h-4 w-4 text-gold-100" aria-hidden="true" />
                  <span>{isTe ? 'పరిచయం చూడండి' : 'Watch Intro'}</span>
                </button>
              </div>
            </div>

            <div className="hidden lg:flex lg:flex-col lg:items-center">
              <img
                src="/brand/salugu-logo-primary.svg"
                alt="SALUGU 360° circular emblem"
                className="h-40 w-40 rounded-full shadow-[0_0_45px_rgba(229,193,88,0.28)]"
              />
              <span className="mt-3 text-xs font-medium text-gold-100/90">
                Every Home. Every Voice. Every Dream.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Citizen Services & Governance Modules Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-forest-900 sm:text-2xl">
              {isTe ? 'పౌర సేవలు & డిజిటల్ పాలన' : 'Citizen Services & Governance Hub'}
            </h2>
            <p className="mt-1 text-sm text-ink-600">
              {isTe
                ? 'గ్రామ పంచాయతీ సమాచారం, హక్కులు, మీడియా & సంభాషణ ఒకే వేదికపై'
                : 'One accessible bilingual gateway for rights, transparency, media, and real-time village connection.'}
            </p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sand-200 bg-surface px-3.5 py-2 text-xs font-semibold text-forest-900 hover:bg-sand-100"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isTe ? 'అంతా వెతకండి' : 'Search All'}</span>
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {GOVERNANCE_SERVICES.map(({ to, titleEn, titleTe, descEn, descTe, tone, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex flex-col justify-between rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-forest-700/45"
            >
              <div>
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-forest-900 group-hover:text-terracotta-700">
                  {isTe ? titleTe : titleEn}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                  {isTe ? descTe : descEn}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest-700 group-hover:text-terracotta-700">
                <span>{isTe ? 'తెరవండి' : 'Open'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Live API Profile & Honest Indicators */}
      <section className="border-y border-sand-200 bg-sand-100/60 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-forest-900 sm:text-2xl">
              {t('home.profileHeading')}
            </h2>
            {profile && (
              <StatusPill status={profile.verification?.status || 'pending_verification'} />
            )}
          </div>

          <div className="mt-5 min-h-[190px] rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            {isLoading && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-16 animate-pulse rounded-xl bg-sand-100" />
                ))}
                <p className="text-sm text-ink-600 sm:col-span-2 lg:col-span-4">
                  {t('home.loadingProfile')}
                </p>
              </div>
            )}

            {isError && (
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="inline-flex items-center gap-2 text-sm text-status-danger">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('home.errorProfile')}</span>
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="rounded-lg border border-forest-900 px-4 py-1.5 text-sm font-semibold text-forest-900 hover:bg-forest-100"
                >
                  {t('status.retry')}
                </button>
              </div>
            )}

            {profile && !isLoading && (
              <div className="space-y-4">
                <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-sand-200 bg-ivory-50 p-4">
                    <dt className="text-xs font-medium text-ink-600">{t('home.districtLabel')}</dt>
                    <dd className="mt-1 text-base font-bold text-forest-900">
                      {pick(profile.location?.district)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-sand-200 bg-ivory-50 p-4">
                    <dt className="text-xs font-medium text-ink-600">{t('home.mandalLabel')}</dt>
                    <dd className="mt-1 text-base font-bold text-forest-900">
                      {pick(profile.location?.mandal)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-sand-200 bg-ivory-50 p-4">
                    <dt className="text-xs font-medium text-ink-600">{t('home.pincodeLabel')}</dt>
                    <dd className="mt-1 text-base font-bold text-forest-900">
                      {profile.location?.pincode || '—'}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-sand-200 bg-ivory-50 p-4">
                    <dt className="text-xs font-medium text-ink-600">
                      {t('home.populationLabel')}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-status-pending">
                      {profile.demographics?.totalPopulation ?? t('home.pendingValue')}
                    </dd>
                  </div>
                </dl>

                <p className="rounded-xl border border-status-pending/25 bg-gold-100/60 px-4 py-3 text-xs leading-relaxed text-ink-700">
                  {profile.verification?.status === 'pending_verification'
                    ? t('home.verificationNoticePending')
                    : profile.verification?.note}
                </p>
              </div>
            )}
          </div>

          {/* Community Pillars Strip */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {COMMUNITY_PILLARS.map(({ to, en, te, Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 rounded-xl border border-sand-200 bg-surface px-4 py-3.5 text-sm font-semibold text-forest-900 shadow-soft transition hover:border-forest-700/40 hover:text-terracotta-700"
              >
                <Icon className="h-5 w-5 shrink-0 text-terracotta-600" aria-hidden="true" />
                <span>{isTe ? te : en}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Official Mana Salugu Anthem Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <AnthemSection />
      </section>
    </div>
  );
}
