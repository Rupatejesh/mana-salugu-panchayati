import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Camera, Compass, Flame, Landmark, Map } from 'lucide-react';

const HUB_LINKS = [
  { to: '/heritage', key: 'heritage.nav.museum', icon: Landmark },
  { to: '/festivals', key: 'heritage.nav.festivals', icon: Flame },
  { to: '/tourism', key: 'heritage.nav.tourism', icon: Compass },
  { to: '/gallery', key: 'heritage.nav.gallery', icon: Camera },
  { to: '/map', key: 'heritage.nav.map', icon: Map },
];

export function HeritageHubNav() {
  const { t } = useTranslation();

  return (
    <div className="border-b border-sand-200 bg-surface">
      <nav
        aria-label={t('heritage.nav.label')}
        className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6"
      >
        {HUB_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  isActive
                    ? 'bg-forest-900 text-gold-100'
                    : 'border border-sand-200 bg-ivory-50 text-ink-700 hover:bg-forest-100 hover:text-forest-900'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t(item.key)}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
