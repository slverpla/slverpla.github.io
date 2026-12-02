import { useEffect, useRef } from 'react';

import { AppConfig } from '@/utils/AppConfig';
import type { Language } from '@/utils/translations';

import { CloseIcon, LockIcon, SearchStatusIcon } from './AppIcons';
import type { GateReason } from './homeTypes';
import { homeText, mobilePlatform } from './homeTypes';

interface SignInGateProps {
  reason: GateReason | null;
  language: Language;
  onClose: () => void;
}

const StoreBadges = ({ className }: { className?: string }) => (
  <div className={className}>
    <a href={AppConfig.storeUrls.ios} target="_blank" rel="noopener noreferrer">
      <img
        src="/assets/images/appstore.webp"
        alt="App Store"
        className="h-10 w-auto"
      />
    </a>
    <a
      href={AppConfig.storeUrls.android}
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        src="/assets/images/googleplay.webp"
        alt="Google Play"
        className="h-10 w-auto"
      />
    </a>
  </div>
);

/**
 * Shown for anything that needs an account. Accounts only exist in the app for now,
 * so the one real next step is getting the app: straight to the right store on a phone,
 * a QR code on a computer.
 */
export const SignInGate = ({ reason, language, onClose }: SignInGateProps) => {
  const t = homeText(language);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!reason) return undefined;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [reason, onClose]);

  if (!reason) return null;

  const platform = mobilePlatform();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={t.gate.close}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gate-title"
        className="relative w-full max-w-md rounded-t-[28px] bg-white px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-6 font-app text-app-dark shadow-2xl sm:rounded-3xl sm:pb-6"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.gate.close}
          className="absolute right-4 top-4 rounded-full p-1.5 text-app-dark hover:bg-black/5"
        >
          <CloseIcon className="size-5" />
        </button>
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-main-100 text-main-500">
          {reason === 'more' ? (
            <SearchStatusIcon className="size-6" />
          ) : (
            <LockIcon className="size-6" />
          )}
        </div>
        <h2 id="gate-title" className="text-xl font-semibold text-app-dark">
          {reason === 'more' ? t.gateApp.moreTitle : t.gate.title}
        </h2>
        <p className="mt-1 text-sm text-app-grey">{t.gate[reason]}</p>

        {platform ? (
          <a
            href={AppConfig.storeUrls[platform]}
            className="mt-5 block rounded-xl bg-main-500 px-4 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-main-600"
          >
            {t.gateApp.getApp}
          </a>
        ) : (
          <div className="mt-5 flex items-center gap-4 rounded-2xl bg-app-light p-4">
            <img
              src={`/assets/images/qr-code_${language}.webp`}
              alt={t.gateApp.scan}
              className="size-24 shrink-0 rounded-lg bg-white p-1"
            />
            <div>
              <p className="text-sm font-semibold">{t.gateApp.getApp}</p>
              <p className="mt-0.5 text-xs text-app-grey">{t.gateApp.scan}</p>
              <StoreBadges className="mt-3 flex flex-wrap gap-2 [&_img]:h-9" />
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-xs text-app-grey">
          {t.gateApp.webSoon}
        </p>
      </div>
    </div>
  );
};
