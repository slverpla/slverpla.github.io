import { Leaf } from 'lucide-react';
import { useState } from 'react';

import type { PublicListing } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';

import { BoxTickIcon, HeartIcon, LocationIcon } from './AppIcons';
import { formatPrice, homeText } from './homeTypes';

interface ListingCardProps {
  listing: PublicListing;
  language: Language;
  onLike: () => void;
  /** Opens the quick view; plain clicks only, so cmd/ctrl-click still opens the link. */
  onOpen?: (listing: PublicListing) => void;
  priority?: boolean;
}

const ListingImage = ({
  listing,
  priority,
}: {
  listing: PublicListing;
  priority: boolean;
}) => {
  const [src, setSrc] = useState(listing.image?.medium ?? null);

  if (!src) {
    return (
      <div className="flex size-full items-center justify-center bg-app-warm text-main-500/40">
        <Leaf className="size-10" aria-hidden />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={listing.title}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      onError={() =>
        setSrc(src === listing.image?.medium ? listing.image.large : null)
      }
    />
  );
};

const warmed = new Set<string>();
/** Start fetching the quick view's large photo as soon as the pointer lands on a card. */
const warmLargeImage = (listing: PublicListing) => {
  const url = listing.image?.large;
  if (!url || warmed.has(url)) return;
  warmed.add(url);
  new Image().src = url;
};

/**
 * Decode the photo the sheet opens with before showing it, so the sheet appears with
 * the photo instead of a grey box for a frame or two. It's cached, so this is quick;
 * the cap keeps a slow network from making the click feel stuck.
 */
const decodeBeforeOpen = (src: string | undefined, open: () => void) => {
  if (!src) {
    open();
    return;
  }
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    open();
  };
  const img = new Image();
  img.src = src;
  img.decode().then(finish, finish);
  setTimeout(finish, 250);
};

/** The app's explore card: tall photo, heart and distance on the photo, bold title, grey excerpt, green price. */
export const ListingCard = ({
  listing,
  language,
  onLike,
  onOpen,
  priority = false,
}: ListingCardProps) => {
  const t = homeText(language);

  return (
    <article className="group relative font-app">
      <a
        href={listing.url}
        className="block focus:outline-none"
        onPointerEnter={() => onOpen && warmLargeImage(listing)}
        onPointerDown={() => onOpen && warmLargeImage(listing)}
        onFocus={() => onOpen && warmLargeImage(listing)}
        onClick={(e) => {
          if (
            !onOpen ||
            e.button !== 0 ||
            e.metaKey ||
            e.ctrlKey ||
            e.shiftKey ||
            e.altKey
          )
            return;
          e.preventDefault();
          decodeBeforeOpen(listing.image?.medium, () => onOpen(listing));
        }}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-app-light group-focus-visible:ring-2 group-focus-visible:ring-main-500">
          <ListingImage listing={listing} priority={priority} />
          {listing.withinKm !== null && (
            <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
              <LocationIcon className="size-3.5" />
              &lt; {listing.withinKm} {t.within}
            </span>
          )}
        </div>
        <div className="mt-2.5 px-0.5">
          <h3 className="truncate text-[15px] font-bold leading-snug text-app-dark sm:text-base">
            {listing.title}
          </h3>
          {listing.subtitle && (
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-app-grey sm:text-sm">
              {listing.subtitle}
            </p>
          )}
          <p className="mt-1 flex items-center gap-1.5 text-[13px] sm:text-sm">
            <span className="text-main-500">
              {listing.price === null
                ? t.trade
                : formatPrice(listing.price, language)}
            </span>
            {(listing.city || listing.canBeShipped) && (
              <span className="flex min-w-0 items-center gap-1 truncate text-xs text-app-grey">
                {listing.city && (
                  <>
                    <LocationIcon className="size-3.5 shrink-0" />
                    <span className="truncate">{listing.city}</span>
                  </>
                )}
                {listing.canBeShipped && (
                  <BoxTickIcon
                    className="ml-0.5 size-3.5 shrink-0"
                    aria-label={t.ships}
                    aria-hidden={false}
                    role="img"
                  />
                )}
              </span>
            )}
          </p>
        </div>
      </a>
      <button
        type="button"
        onClick={onLike}
        aria-label={t.save}
        className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:scale-105 hover:bg-black/40"
      >
        <HeartIcon className="size-[18px]" />
      </button>
    </article>
  );
};
