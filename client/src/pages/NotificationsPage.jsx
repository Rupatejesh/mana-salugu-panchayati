import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Bell, CheckCheck, ShieldCheck } from 'lucide-react';
import {
  fetchNotificationAdapters,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/apiClient';
import { PageHeader } from '../components/ui/PageHeader';

export function NotificationsPage() {
  const { i18n, t } = useTranslation();
  const isTe = i18n.language === 'te';
  const qc = useQueryClient();

  const notifQ = useQuery({ queryKey: ['notifications'], queryFn: () => fetchNotifications() });
  const adaptersQ = useQuery({
    queryKey: ['notification-adapters'],
    queryFn: fetchNotificationAdapters,
  });

  const markOne = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  const markAll = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      qc.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  const items = notifQ.data?.data || [];
  const adapters = adaptersQ.data;

  return (
    <div>
      <PageHeader title={t('notifications.title')} subtitle={t('notifications.subtitle')} />

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-forest-900">
            <Bell className="h-4 w-4 text-forest-700" aria-hidden="true" />
            {t('notifications.inboxTitle')} ({items.length})
          </span>
          {items.some((i) => !i.isRead) && (
            <button
              type="button"
              onClick={() => markAll.mutate()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-forest-900 px-3.5 py-2 text-xs font-bold text-gold-100 hover:bg-forest-800"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              {t('notifications.markAllRead')}
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand-200 bg-surface p-10 text-center text-sm text-ink-600">
            {t('notifications.empty')}
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((n) => (
              <li
                key={n.id}
                className={`rounded-2xl border p-4 shadow-soft ${
                  n.isRead ? 'border-sand-200 bg-surface' : 'border-gold-600/40 bg-gold-100/25'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-forest-900">
                      {isTe && n.title.te ? n.title.te : n.title.en}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-700">
                      {isTe && n.body.te ? n.body.te : n.body.en}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markOne.mutate(n.id)}
                      className="rounded-lg border border-sand-200 bg-surface px-2.5 py-1 text-xs font-semibold text-forest-900"
                    >
                      {t('notifications.markRead')}
                    </button>
                  )}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-500">
                  <Link
                    to={n.deepLink || '/portal'}
                    className="font-semibold text-forest-700 hover:underline"
                  >
                    {t('common.readMore')} →
                  </Link>
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Honest External Delivery Channel Status */}
        {adapters && (
          <section className="rounded-2xl border border-sand-200 bg-surface p-5 text-xs text-ink-700">
            <p className="inline-flex items-center gap-1.5 font-bold text-forest-900">
              <ShieldCheck className="h-4 w-4 text-forest-700" aria-hidden="true" />
              {t('notifications.channelsTitle')}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {Object.entries(adapters).map(([key, info]) => (
                <div key={key} className="rounded-xl border border-sand-200 bg-ivory-50 p-2.5">
                  <p className="font-bold uppercase text-forest-900">{key.replace('_', ' ')}</p>
                  <p className="mt-0.5 text-[11px]">
                    {info.enabled ? t('notifications.active') : t('notifications.notConfigured')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
