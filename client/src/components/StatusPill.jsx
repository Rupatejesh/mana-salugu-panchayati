import { CheckCircle2, Clock, FlaskConical, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const STYLES = {
  verified: {
    cls: 'border-status-verified/30 bg-forest-100 text-status-verified',
    Icon: CheckCircle2,
  },
  pending_verification: {
    cls: 'border-status-pending/30 bg-gold-100 text-status-pending',
    Icon: Clock,
  },
  development_sample: {
    cls: 'border-terracotta-600/30 bg-terracotta-100 text-terracotta-700',
    Icon: FlaskConical,
  },
  offline: {
    cls: 'border-status-danger/30 bg-terracotta-100 text-status-danger',
    Icon: AlertCircle,
  },
};

export function StatusPill({ status = 'pending_verification', label }) {
  const { t } = useTranslation();
  const config = STYLES[status] || STYLES.pending_verification;
  const Icon = config.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.cls}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label || t(`badges.${status}`, status)}</span>
    </span>
  );
}
