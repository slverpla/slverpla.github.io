import { useEffect, useRef } from 'react';

import type { PublicListing } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';

import { CloseIcon, HeartIcon } from './AppIcons';
import { homeText } from './homeTypes';
import { ListingDetails } from './ListingDetails';

interface ListingSheetProps {
  listing: PublicListing | null;
  language: Language;
  onClose: () => void;
  onLike: () => void;
}

/**
 * A quick look at a listing, like the app's long-press preview (PlantPreviewPopup).
 */
export const ListingSheet = ({
  listing,
  language,
  onClose,
  onLike,
}: ListingSheetProps) => {
  const t = homeText(language);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!listing) return undefined;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [listing, onClose]);

  if (!listing) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center font-app text-app-dark sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={t.quickView.close}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="listing-title"
        className="relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:max-w-3xl sm:flex-row sm:rounded-2xl"
      >
        <ListingDetails
          listing={listing}
          language={language}
          headingId="listing-title"
          overlay={
            <div className="absolute right-3 top-3 flex gap-2">
              <button
                type="button"
                onClick={onLike}
                aria-label={t.save}
                className="flex size-9 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/40"
              >
                <HeartIcon className="size-5" />
              </button>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={t.quickView.close}
                className="flex size-9 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/40"
              >
                <CloseIcon className="size-5" />
              </button>
            </div>
          }
        />
      </div>
    </div>
  );
};
