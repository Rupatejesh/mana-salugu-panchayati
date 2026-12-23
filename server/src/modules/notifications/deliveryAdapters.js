/**
 * Notification Delivery Channel Adapters (Phase 16).
 *
 * In-app notifications are the fully working baseline.
 * External channels (Email, SMS, WhatsApp, Web Push) are honestly reported as
 * unconfigured until explicitly authorized & configured with environment credentials.
 * Never claims external delivery succeeded when disabled.
 */
export function getNotificationAdaptersStatus() {
  return {
    in_app: { configured: true, enabled: true, description: 'Working baseline stored in MongoDB.' },
    email: {
      configured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
      enabled: false,
      description: 'Optional adapter — configure SMTP_* env vars privately when approved.',
    },
    sms: {
      configured: Boolean(process.env.SMS_PROVIDER_KEY),
      enabled: false,
      description: 'Optional adapter — no paid SMS gateway active.',
    },
    whatsapp: {
      configured: Boolean(process.env.WHATSAPP_API_TOKEN),
      enabled: false,
      description: 'Optional adapter — no external WhatsApp Business API active.',
    },
    web_push: {
      configured: Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY),
      enabled: false,
      description: 'Optional adapter — requires explicit user opt-in and VAPID keys.',
    },
  };
}
