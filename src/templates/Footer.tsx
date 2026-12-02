import Link from 'next/link';

import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { AppConfig } from '../utils/AppConfig';
import type { Language } from '../utils/translations';
import { translations } from '../utils/translations';
import { LogoMark } from './Logo';

interface FooterProps {
  language?: Language;
}

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden>
    <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" />
  </svg>
);

const Footer = ({ language = 'en' }: FooterProps) => {
  const t = translations[language];
  const prefix = language === 'en' ? '' : '/nl';
  const homeHref = language === 'en' ? '/' : '/nl/';
  const links = [
    { href: homeHref, label: t.footer.home },
    { href: `${prefix}/features/`, label: t.footer.features },
    { href: `${prefix}/get-plantative/`, label: t.footer.getApp },
    { href: `${prefix}/about/`, label: t.footer.about },
    { href: `${prefix}/terms/`, label: t.footer.terms },
    { href: `${prefix}/privacy-policy/`, label: t.footer.privacyPolicy },
  ];

  return (
    <footer className="border-t border-app-border bg-app-light pb-[env(safe-area-inset-bottom)] font-app text-app-dark sm:pb-0">
      <div className="mx-auto max-w-[2520px] px-6 py-10 lg:px-10 xl:px-20">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link href={homeHref} className="flex items-center">
            <LogoMark className="h-11 w-auto" />
          </Link>
          <nav>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="underline-offset-2 hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-app-border pt-6 text-sm text-app-grey sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {AppConfig.title}
          </p>
          <div className="flex items-center gap-4">
            <LanguageSwitcher className="-mx-2" />
            <a
              href={AppConfig.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="hover:text-app-dark"
            >
              <InstagramIcon />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export { Footer };
