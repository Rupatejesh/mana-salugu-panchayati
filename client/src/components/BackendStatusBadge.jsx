import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Wifi, WifiOff, Database } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { fetchHealth } from '../api/apiClient';

/**
 * Live backend + MongoDB Atlas connectivity indicator.
 * Shows honest state without fabricating connectivity.
 */
export function BackendStatusBadge() {
  const { t } = useTranslation();

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['system-health'],
    queryFn: fetchHealth,
    retry: 1,
    refetchInterval: 30000,
    staleTime: 10000,
  });

  if (isLoading) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-surface px-3 py-1 text-xs font-medium text-ink-600">
        <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />
        {t('status.checking')}
      </span>
    );
  }

  if (isError || !data) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-status-danger/30 bg-terracotta-100 px-3 py-1 text-xs font-medium text-status-danger">
        <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
        {t('status.apiOffline')}
        <button
          type="button"
          onClick={() => refetch()}
          className="ml-1 underline underline-offset-2 hover:opacity-80"
          aria-label={t('status.retry')}
        >
          {t('status.retry')}
        </button>
      </span>
    );
  }

  const db = data.database;
  const connected = db?.ready === true;
  const notConfigured = db?.state === 'not_configured';

  const toneClass = connected
    ? 'border-status-verified/30 bg-forest-100 text-status-verified'
    : 'border-status-pending/30 bg-gold-100 text-status-pending';

  const label = connected
    ? t('status.apiOnlineDbConnected')
    : notConfigured
      ? t('status.apiOnlineDbPending')
      : t('status.apiOnlineDbDown');

  return (
    <button
      type="button"
      onClick={() => refetch()}
      title="Click to re-check API & MongoDB readiness"
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition hover:opacity-90 ${toneClass}`}
    >
      {connected ? (
        <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Database className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{label}</span>
      {isFetching && <RefreshCw className="h-3 w-3 animate-spin" aria-hidden="true" />}
    </button>
  );
}
