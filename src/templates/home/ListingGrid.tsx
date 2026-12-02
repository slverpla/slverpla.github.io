import type { ReactNode } from 'react';

import type { PublicListing } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';

import { ListingCard } from './ListingCard';

interface ListingGridProps {
  title: ReactNode;
  listings: PublicListing[];
  language: Language;
  onLike: () => void;
  onOpen?: (listing: PublicListing) => void;
  chip?: ReactNode;
  loading?: boolean;
  emptyText?: string;
}

const SkeletonCard = () => (
  <div className="animate-pulse">
    <div className="aspect-[4/5] rounded-2xl bg-gray-200" />
    <div className="mt-2 h-4 w-3/4 rounded bg-gray-200" />
    <div className="mt-1.5 h-3 w-1/2 rounded bg-gray-200" />
  </div>
);

export const ListingGrid = ({
  title,
  listings,
  language,
  onLike,
  onOpen,
  chip,
  loading = false,
  emptyText,
}: ListingGridProps) => (
  <section className="p-4 font-app sm:p-6 lg:px-10 xl:px-20">
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      {chip}
      <h2 className="text-[22px] font-semibold text-app-dark sm:text-2xl">
        {title}
      </h2>
    </div>
    {!loading && listings.length === 0 && emptyText ? (
      <p className="rounded-2xl bg-app-light px-5 py-10 text-center text-sm text-app-grey">
        {emptyText}
      </p>
    ) : (
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {loading
          ? Array.from({ length: 10 }, (_, i) => <SkeletonCard key={i} />)
          : listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                language={language}
                onLike={onLike}
                onOpen={onOpen}
              />
            ))}
      </div>
    )}
  </section>
);
