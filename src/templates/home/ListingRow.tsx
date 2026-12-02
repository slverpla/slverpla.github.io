import type { ReactNode } from 'react';
import { useRef } from 'react';

import type { PublicListing } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';

import { ArrowLeftIcon, ArrowRightIcon } from './AppIcons';
import { homeText } from './homeTypes';
import { ListingCard } from './ListingCard';

interface ListingRowProps {
  title: string;
  listings: PublicListing[];
  language: Language;
  onLike: () => void;
  onOpen?: (listing: PublicListing) => void;
  /** Called when "next" is pressed while the row is already scrolled to the end. */
  onEnd?: () => void;
  chip?: ReactNode;
  onSeeAll?: () => void;
  priority?: boolean;
}

const ArrowButton = ({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    className="flex size-8 items-center justify-center rounded-full bg-app-light text-app-dark transition hover:bg-black/10"
  >
    {children}
  </button>
);

export const ListingRow = ({
  title,
  listings,
  language,
  onLike,
  onOpen,
  onEnd,
  chip,
  onSeeAll,
  priority = false,
}: ListingRowProps) => {
  const t = homeText(language);
  const scroller = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    if (
      direction === 1 &&
      el.scrollLeft + el.clientWidth >= el.scrollWidth - 32
    ) {
      onEnd?.();
      return;
    }
    el.scrollBy({
      left: direction * el.clientWidth * 0.9,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-4 font-app sm:py-5">
      <div className="mb-3 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 xl:px-20">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-[22px] font-semibold text-app-dark sm:text-2xl">
            {title}
          </h2>
          {chip}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="flex items-center gap-0.5 text-sm font-medium text-main-500 underline-offset-2 hover:underline"
            >
              {t.seeAll}
              <ArrowRightIcon className="size-4" />
            </button>
          )}
          <div className="hidden gap-2 md:flex">
            <ArrowButton label={t.previous} onClick={() => scrollBy(-1)}>
              <ArrowLeftIcon className="size-4" />
            </ArrowButton>
            <ArrowButton label={t.next} onClick={() => scrollBy(1)}>
              <ArrowRightIcon className="size-4" />
            </ArrowButton>
          </div>
        </div>
      </div>
      <div
        ref={scroller}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 sm:scroll-px-6 sm:gap-4 sm:px-6 lg:scroll-px-10 lg:px-10 xl:scroll-px-20 xl:px-20"
      >
        {listings.map((listing, i) => (
          <div
            key={listing.id}
            className="w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18.5%] xl:w-[15.5%] 2xl:w-[13.2%]"
          >
            <ListingCard
              listing={listing}
              language={language}
              onLike={onLike}
              onOpen={onOpen}
              priority={priority && i < 4}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
