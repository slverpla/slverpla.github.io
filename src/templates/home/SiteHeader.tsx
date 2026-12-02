import classNames from 'classnames';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';

import { LogoMark } from '@/templates/Logo';
import type { Language } from '@/utils/translations';

import { MenuIcon, UserIcon } from './AppIcons';
import { AppTabs } from './AppTabs';
import type { GateReason } from './homeTypes';
import { homeText } from './homeTypes';
import { SearchPill } from './SearchPill';

type SearchProps = Omit<ComponentProps<typeof SearchPill>, 'language'>;

interface SiteHeaderProps {
  language: Language;
  onGate: (reason: GateReason) => void;
  /** Only the home page passes this; it also gets the app tabs. */
  search?: SearchProps;
}

/** The same page in the other language, e.g. /about/ <-> /nl/about/. */
function useOtherLanguageHref(language: Language): string {
  const { asPath } = useRouter();
  const path = asPath.split(/[?#]/)[0] ?? '/';
  // Listing pages have one address for both languages.
  if (path.startsWith('/product/')) return language === 'nl' ? '/' : '/nl/';
  if (language === 'nl') return path.replace(/^\/nl(?=\/|$)/, '') || '/';
  return path === '/' ? '/nl/' : `/nl${path}`;
}

function useScrolled(): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return scrolled;
}

export const SiteHeader = ({ language, onGate, search }: SiteHeaderProps) => {
  const t = homeText(language);
  const scrolled = useScrolled();
  const isHome = Boolean(search);
  const otherLanguage = language === 'en' ? 'nl' : 'en';
  const otherLanguageHref = useOtherLanguageHref(language);
  const homeHref = language === 'en' ? '/' : '/nl/';
  const getAppHref = `${language === 'en' ? '' : '/nl'}/get-plantative/`;

  return (
    <header
      className={classNames(
        'sticky top-0 z-40 bg-white font-app text-app-dark transition-shadow',
        scrolled
          ? 'shadow-[0_1px_0_rgba(0,0,0,0.08),0_6px_16px_rgba(0,0,0,0.04)]'
          : 'shadow-[0_1px_0_rgba(0,0,0,0.08)]',
      )}
    >
      <div
        className={classNames(
          'flex items-center justify-between gap-4 px-4 pt-3 sm:px-6 sm:pt-4 lg:px-10 xl:px-20',
          {
            'pb-3 sm:pb-4': !isHome,
            // Equal-width side columns keep the tabs centred on the page,
            // in line with the search pill, however wide the logo/actions are.
            'lg:grid lg:grid-cols-[1fr_auto_1fr]': isHome,
          },
        )}
      >
        <Link
          href={homeHref}
          className="flex shrink-0 items-center justify-self-start"
        >
          <LogoMark className="h-10 w-auto" />
        </Link>

        {isHome && (
          <div className="hidden lg:block">
            <AppTabs language={language} onGate={onGate} active="explore" />
          </div>
        )}

        <div className="flex items-center gap-1 justify-self-end">
          {isHome && (
            <div className="hidden sm:block lg:hidden">
              <AppTabs
                language={language}
                onGate={onGate}
                active="explore"
                compact
              />
            </div>
          )}
          <Link
            href={getAppHref}
            className={classNames(
              'rounded-full px-3 py-2.5 text-sm font-medium text-app-dark hover:bg-black/5',
              { 'sm:hidden xl:block': isHome },
            )}
          >
            {t.getApp}
          </Link>
          <Link
            href={otherLanguageHref}
            hrefLang={otherLanguage}
            className="rounded-full px-3 py-2.5 text-sm font-medium uppercase text-app-dark hover:bg-black/5"
          >
            {otherLanguage}
          </Link>
          {isHome && (
            <button
              type="button"
              onClick={() => onGate('profile')}
              aria-label={t.menu}
              className="ml-1 hidden items-center gap-2.5 rounded-full border border-app-border py-1.5 pl-3 pr-1.5 transition hover:shadow-md lg:flex"
            >
              <MenuIcon className="size-[18px] text-app-dark" />
              <span className="flex size-8 items-center justify-center rounded-full bg-app-light text-app-dark">
                <UserIcon className="size-[18px]" />
              </span>
            </button>
          )}
        </div>
      </div>

      {search && (
        <div className="flex justify-center px-4 pb-4 pt-3 sm:px-6 lg:px-10">
          <SearchPill language={language} {...search} />
        </div>
      )}
    </header>
  );
};
