import { useTranslation } from 'react-i18next';
import {
  PhoneCall,
  AlertTriangle,
  ShieldAlert,
  Ambulance,
  Flame,
  HeartPulse,
  Baby,
  UserCheck,
  Lock,
} from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatusPill } from '../../components/StatusPill';

const HELPLINES = [
  { number: '112', key: 'national', Icon: ShieldAlert, urgent: true },
  { number: '108', key: 'ambulance', Icon: Ambulance, urgent: true },
  { number: '100', key: 'police', Icon: ShieldAlert, urgent: true },
  { number: '101', key: 'fire', Icon: Flame, urgent: true },
  { number: '104', key: 'health', Icon: HeartPulse, urgent: false },
  { number: '1098', key: 'childline', Icon: Baby, urgent: false },
  { number: '181', key: 'women', Icon: UserCheck, urgent: false },
  { number: '1930', key: 'cyber', Icon: Lock, urgent: false },
];

export function EmergencyPage() {
  const { t } = useTranslation();

  return (
    <div>
      <PageHeader
        title={t('emergency.title')}
        subtitle={t('emergency.subtitle')}
        status="pending_verification"
      />

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HELPLINES.map(({ number, key, Icon, urgent }) => (
            <article
              key={number}
              className={`flex flex-col justify-between rounded-2xl border bg-surface p-5 shadow-soft ${
                urgent ? 'border-status-danger/35' : 'border-sand-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                      urgent
                        ? 'bg-terracotta-100 text-status-danger'
                        : 'bg-forest-100 text-forest-900'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="text-2xl font-extrabold tracking-tight text-forest-900">
                    {number}
                  </span>
                </div>
                <h2 className="mt-4 text-sm font-bold text-forest-900">
                  {t(`emergency.lines.${key}.name`)}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                  {t(`emergency.lines.${key}.desc`)}
                </p>
              </div>

              <a
                href={`tel:${number}`}
                className={`mt-5 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  urgent
                    ? 'bg-status-danger text-white hover:opacity-90'
                    : 'bg-forest-900 text-ivory-50 hover:bg-forest-700'
                }`}
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                <span>
                  {t('emergency.callNow')} {number}
                </span>
              </a>
            </article>
          ))}
        </div>

        <section className="rounded-2xl border border-status-pending/30 bg-gold-100/60 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-forest-900">
              <AlertTriangle className="h-4 w-4 text-status-pending" aria-hidden="true" />
              <span>{t('emergency.localTitle')}</span>
            </h2>
            <StatusPill status="pending_verification" />
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">{t('emergency.localBody')}</p>
        </section>
      </div>
    </div>
  );
}
