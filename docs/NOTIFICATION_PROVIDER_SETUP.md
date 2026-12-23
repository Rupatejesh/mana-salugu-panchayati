# Notification Provider Setup — SALUGU 360°

External delivery adapters in `server/src/modules/notifications/deliveryAdapters.js` are **honestly disabled by default** until approved and configured privately in `server/.env`:

| Channel    |  Current Status  | Required Env Vars (Future)                                     |
| :--------- | :--------------: | :------------------------------------------------------------- |
| `in_app`   |  ✅ **Active**   | Built-in MongoDB                                               |
| `email`    | ⏸ Not configured | `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`                          |
| `sms`      | ⏸ Not configured | `SMS_PROVIDER_KEY` (paid gateway — requires explicit approval) |
| `whatsapp` | ⏸ Not configured | `WHATSAPP_API_TOKEN`                                           |
| `web_push` | ⏸ Not configured | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (explicit user opt-in) |

Never commit credentials or send live bulk messages without explicit authorization.
