import classNames from 'classnames';
import Link from 'next/link';

import type { Language } from '@/utils/translations';

import type { AppTabKey, GateReason } from './homeTypes';
import { APP_TABS, homeText } from './homeTypes';

interface AppTabsProps {
  language: Language;
  onGate: (reason: GateReason) => void;
  compact?: boolean;
  active?: AppTabKey | null;
}

/** The app's tabs for wider screens: same icons, the current one sits in a grey pill like in the app. */
export const AppTabs = ({
  language,
  onGate,
  compact = false,
  active: activeTab = 'explore',
}: AppTabsProps) => {
  const t = homeText(language);

  return (
    <nav aria-label="Plantative">
      <ul className="flex items-center gap-1 lg:gap-2 xl:gap-3">
        {APP_TABS.map(({ key, icon: Icon }) => {
          const active = key === activeTab;
          const className = classNames(
            'flex items-center gap-2 rounded-full text-sm text-app-dark transition-colors',
            compact ? 'p-2' : 'px-4 py-2',
            active ? 'bg-black/10 font-semibold' : 'hover:bg-black/5',
          );
          const content = (
            <>
              <Icon className={compact ? 'size-5' : 'size-[22px]'} />
              <span className={compact ? 'sr-only' : ''}>{t.tabs[key]}</span>
            </>
          );
          return (
            <li key={key}>
              {key === 'explore' && !active ? (
                <Link
                  href={language === 'en' ? '/' : '/nl/'}
                  className={className}
                >
                  {content}
                </Link>
              ) : (
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={
                    active || key === 'explore'
                      ? undefined
                      : () => onGate(key as GateReason)
                  }
                  className={className}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
