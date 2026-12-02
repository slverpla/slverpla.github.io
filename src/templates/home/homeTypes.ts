import { AppConfig } from '@/utils/AppConfig';
import type { Language } from '@/utils/translations';
import { translations } from '@/utils/translations';

import type { AppIcon } from './AppIcons';
import {
  AddSquareIcon,
  CareIcon,
  ChatsIcon,
  SearchStatusIcon,
  UserIcon,
} from './AppIcons';

export type HomeText = (typeof translations)['en']['home'];

export const homeText = (language: Language): HomeText =>
  translations[language].home;

export type AppTabKey = 'explore' | 'care' | 'add' | 'chats' | 'profile';

export type GateReason =
  | Exclude<AppTabKey, 'explore'>
  | 'like'
  | 'camera'
  | 'wanted'
  | 'more';

/** The app's bottom navigation, same icons and order (lib/features/dashboard/dashboard.dart). */
export const APP_TABS: { key: AppTabKey; icon: AppIcon }[] = [
  { key: 'explore', icon: SearchStatusIcon },
  { key: 'care', icon: CareIcon },
  { key: 'add', icon: AddSquareIcon },
  { key: 'chats', icon: ChatsIcon },
  { key: 'profile', icon: UserIcon },
];

export type DealFilter = 'any' | 'buy' | 'trade';

/** The phone platform the visitor is on, or null on a computer. */
export function mobilePlatform(): 'ios' | 'android' | null {
  if (typeof navigator === 'undefined') return null;
  if (/Android/i.test(navigator.userAgent)) return 'android';
  if (
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    // iPadOS reports itself as a Mac with touch.
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
    return 'ios';
  return null;
}

export function formatPrice(price: number, language: Language): string {
  return new Intl.NumberFormat(language === 'nl' ? 'nl-BE' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);
}

/**
 * Opens a listing in the app from a tap on plantative.com. A universal/app link to
 * the same domain stays in the browser, so this uses the app's own scheme and goes
 * to the store when the page is still showing a moment later (no app installed).
 */
export function openListingInApp(id: string): void {
  const platform = mobilePlatform();
  if (!platform) return;
  const store =
    platform === 'android'
      ? AppConfig.storeUrls.android
      : AppConfig.storeUrls.ios;
  const timer = window.setTimeout(() => {
    if (document.visibilityState === 'visible') window.location.href = store;
  }, 1500);
  const cancel = () => {
    if (document.visibilityState === 'hidden') window.clearTimeout(timer);
  };
  document.addEventListener('visibilitychange', cancel, { once: true });
  window.location.href = `plantative://plantative.com/product/${encodeURIComponent(id)}`;
}
