import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bot } from 'lucide-react';
import { useAnthem } from '../context/useAnthem';

/**
 * Subtle floating launcher pill for SALUGU AI SAHAYAKUDU.
 * - Never auto-opens.
 * - Shifts safely upward when the persistent Mana Salugu Anthem dock is open.
 * - Hidden on /ai-assistant itself.
 */
export function AiAssistantLauncher() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { dockVisible } = useAnthem();

  if (pathname === '/ai-assistant') return null;

  return (
    <Link
      to="/ai-assistant"
      aria-label={t('ai.launcherLabel')}
      className={`fixed right-4 z-30 inline-flex items-center gap-2 rounded-full border border-gold-600/40 bg-forest-900 px-4 py-2.5 text-xs font-bold text-gold-100 shadow-xl transition hover:bg-forest-800 ${
        dockVisible ? 'bottom-24' : 'bottom-4'
      }`}
    >
      <Bot className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">{t('ai.launcherShort')}</span>
    </Link>
  );
}
