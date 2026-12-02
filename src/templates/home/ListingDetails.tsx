import { Leaf } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';

import { AppConfig } from '@/utils/AppConfig';
import type { PublicListing } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';

import { BoxTickIcon, LocationIcon } from './AppIcons';
import {
  formatPrice,
  homeText,
  mobilePlatform,
  openListingInApp,
} from './homeTypes';

interface ListingDetailsProps {
  listing: PublicListing;
  language: Language;
  headingId: string;
  /** `h1` on the listing's own page, `h2` inside the home page's sheet. */
  heading?: 'h1' | 'h2';
  /** Buttons over the top-right of the photo. */
  overlay?: ReactNode;
}

/**
 * Like the app: show the medium photo straight away (the card already loaded it, so it
 * comes from the browser cache) and fade the large one in over it once it has arrived.
 */
const ProgressivePhoto = ({
  image,
  alt,
}: {
  image: NonNullable<PublicListing['image']>;
  alt: string;
}) => {
  const [largeReady, setLargeReady] = useState(false);
  const [largeFailed, setLargeFailed] = useState(false);
  // A large photo that is already cached may finish before React attaches onLoad.
  const largeRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLargeReady(true);
  }, []);

  return (
    <>
      <img
        src={image.medium}
        alt={largeReady ? '' : alt}
        aria-hidden={largeReady || undefined}
        fetchPriority="high"
        decoding="sync"
        className="absolute inset-0 size-full object-cover"
      />
      {!largeFailed && (
        <img
          ref={largeRef}
          src={image.large}
          alt={largeReady ? alt : ''}
          decoding="async"
          onLoad={() => setLargeReady(true)}
          onError={() => setLargeFailed(true)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${
            largeReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </>
  );
};

/**
 * Photo and details of one listing, with the way into the app: the quick-view sheet
 * on the home page and the /product/ page both show this, side by side from `sm` up.
 * On a phone the button opens the app (or its store page); on a computer there is no
 * app to open, so it points to the phone instead.
 */
export const ListingDetails = ({
  listing,
  language,
  headingId,
  heading: Heading = 'h2',
  overlay,
}: ListingDetailsProps) => {
  const t = homeText(language);
  const platform = mobilePlatform();
  const { image } = listing;

  return (
    <>
      <div className="relative aspect-[4/3] max-h-[45svh] w-full shrink-0 bg-app-light sm:aspect-auto sm:max-h-none sm:min-h-[420px] sm:w-1/2">
        {image ? (
          <ProgressivePhoto
            key={listing.id}
            image={image}
            alt={listing.title}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-app-warm text-main-500/40">
            <Leaf className="size-12" aria-hidden />
          </div>
        )}
        {listing.withinKm !== null && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
            <LocationIcon className="size-3.5" />
            &lt; {listing.withinKm} {t.within}
          </span>
        )}
        {overlay}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-5 sm:p-6">
        <Heading
          id={headingId}
          className="text-xl font-bold leading-snug text-app-dark"
        >
          {listing.title}
        </Heading>
        {listing.subtitle && (
          <p className="mt-2 text-sm leading-relaxed text-app-darker">
            {listing.subtitle}
          </p>
        )}
        <p className="mt-3 text-lg font-bold text-main-500">
          {listing.price === null
            ? t.quickView.tradeOnly
            : formatPrice(listing.price, language)}
        </p>
        <div className="mt-3 space-y-2 text-sm text-app-grey">
          {listing.city && (
            <p className="flex items-center gap-1.5">
              <LocationIcon className="size-4 shrink-0" />
              {listing.city}
            </p>
          )}
          {listing.canBeShipped && (
            <p className="flex items-center gap-1.5">
              <BoxTickIcon className="size-4 shrink-0" />
              {t.quickView.ships}
            </p>
          )}
        </div>

        <div className="mt-auto pt-6">
          {platform ? (
            <>
              <a
                href={listing.url}
                onClick={(e) => {
                  e.preventDefault();
                  openListingInApp(listing.id);
                }}
                className="block rounded-xl bg-main-500 px-4 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-main-600"
              >
                {t.quickView.openInApp}
              </a>
              <p className="mt-2 text-center text-xs text-app-grey">
                {t.quickView.openHint}
              </p>
            </>
          ) : (
            <div className="rounded-2xl bg-app-light p-4">
              <p className="text-sm font-semibold">{t.quickView.scanTitle}</p>
              <p className="mt-0.5 text-xs text-app-grey">
                {t.quickView.openHint}
              </p>
              <div className="mt-3 flex items-center gap-3">
                <img
                  src={`/assets/images/qr-code_${language}.webp`}
                  alt={t.quickView.scanHint}
                  className="size-20 shrink-0 rounded-lg bg-white p-1"
                />
                <div className="flex flex-col gap-2">
                  <a
                    href={AppConfig.storeUrls.ios}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="/assets/images/appstore.webp"
                      alt="App Store"
                      className="h-9 w-auto"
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
                      className="h-9 w-auto"
                    />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
