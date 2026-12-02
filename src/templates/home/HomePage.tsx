import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Meta } from '@/layout/Meta';
import { Footer } from '@/templates/Footer';
import type {
  HomeSnapshot,
  ListingsQuery,
  PublicHome,
  PublicListing,
  SectionKey,
} from '@/utils/publicApi';
import { fetchHome, fetchListings } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';
import { translations } from '@/utils/translations';

import { ArrowLeftIcon, CloseIcon, LocationIcon } from './AppIcons';
import { HomeJsonLd } from './HomeJsonLd';
import type { DealFilter, GateReason } from './homeTypes';
import { homeText } from './homeTypes';
import { ListingGrid } from './ListingGrid';
import { ListingRow } from './ListingRow';
import { ListingSheet } from './ListingSheet';
import { SignInGate } from './SignInGate';
import { SiteHeader } from './SiteHeader';

const NEAR_KEY = 'plantative:near';
// Same shape the API accepts; anything else would 400 the whole page.
const NEAR_PATTERN = /^-?\d{1,2}(\.\d)?,-?\d{1,3}(\.\d)?$/;
const SECTION_KEYS: SectionKey[] = [
  'nearby',
  'fresh',
  'popular',
  'cuttings',
  'produce',
];
/** How many pages of listings a search looks through, on top of the home sections. */
const SEARCH_PAGES = 3;

type LocationStatus = 'idle' | 'locating' | 'denied' | 'unavailable';

interface HomePageProps {
  language: Language;
  snapshot: HomeSnapshot;
}

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const matchesDeal = (deal: DealFilter) => (listing: PublicListing) =>
  deal === 'any' ||
  (deal === 'trade' ? listing.price === null : listing.price !== null);

const uniqueById = (listings: PublicListing[]) =>
  Array.from(new Map(listings.map((l) => [l.id, l])).values());

const isDeal = (value: unknown): value is DealFilter =>
  value === 'any' || value === 'buy' || value === 'trade';

/** The listings endpoint query behind each home section's "See all". */
function sectionQuery(key: SectionKey, near: string | null): ListingsQuery {
  switch (key) {
    case 'nearby':
      return near ? { sort: 'nearby', near } : { sort: 'newest' };
    case 'popular':
      return { sort: 'popular', near: near ?? undefined };
    case 'cuttings':
      return { category: 'cuttings', near: near ?? undefined };
    case 'produce':
      return { category: 'produce', near: near ?? undefined };
    default:
      return { sort: 'newest', near: near ?? undefined };
  }
}

const firstParam = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? '';

export const HomePage = ({ language, snapshot }: HomePageProps) => {
  const t = homeText(language);
  const seo = translations[language].seo.home;
  const router = useRouter();

  // What the page shows lives in the URL, so back/forward and shared links work.
  const submittedQuery = router.isReady
    ? firstParam(router.query.q).trim()
    : '';
  const rawSection = router.isReady ? firstParam(router.query.section) : '';
  const section = SECTION_KEYS.includes(rawSection as SectionKey)
    ? (rawSection as SectionKey)
    : null;
  const rawDeal = router.isReady ? firstParam(router.query.deal) : '';
  const deal: DealFilter = isDeal(rawDeal) ? rawDeal : 'any';

  const [home, setHome] = useState<PublicHome | null>(snapshot.home);
  const [offline, setOffline] = useState(false);
  const [near, setNear] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');
  const [query, setQuery] = useState('');
  const [gate, setGate] = useState<GateReason | null>(null);
  const [preview, setPreview] = useState<PublicListing | null>(null);

  const [sectionItems, setSectionItems] = useState<PublicListing[]>([]);
  const [sectionPage, setSectionPage] = useState(1);
  const [sectionHasMore, setSectionHasMore] = useState(false);
  const [sectionTotal, setSectionTotal] = useState<number | null>(null);
  const [sectionLoading, setSectionLoading] = useState(false);

  const [searchPool, setSearchPool] = useState<PublicListing[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const updateUrl = useCallback(
    (
      params: { q?: string; section?: SectionKey; deal?: DealFilter },
      { replace = false } = {},
    ) => {
      const next: Record<string, string> = {};
      if (params.q) next.q = params.q;
      if (params.section) next.section = params.section;
      if (params.deal && params.deal !== 'any') next.deal = params.deal;
      // Filters refine the current view, so they don't add a history entry.
      router[replace ? 'replace' : 'push'](
        { pathname: router.pathname, query: next },
        undefined,
        { shallow: true, scroll: !replace },
      );
    },
    [router],
  );

  const refresh = useCallback(async (nearValue: string | null) => {
    try {
      setHome(await fetchHome(nearValue ?? undefined));
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem(NEAR_KEY);
    const stored = raw && NEAR_PATTERN.test(raw) ? raw : null;
    if (raw && !stored) localStorage.removeItem(NEAR_KEY);
    setNear(stored);
    refresh(stored);
  }, [refresh]);

  // Keep the search field in step with the URL (e.g. after pressing back).
  useEffect(() => {
    if (router.isReady) setQuery(submittedQuery);
  }, [router.isReady, submittedQuery]);

  // "See all": the whole section, a page at a time.
  const loadSection = useCallback(
    async (key: SectionKey, page: number) => {
      setSectionLoading(true);
      try {
        const result = await fetchListings({
          ...sectionQuery(key, near),
          page,
        });
        setSectionItems((prev) =>
          page === 1 ? result.items : uniqueById([...prev, ...result.items]),
        );
        setSectionPage(page);
        setSectionHasMore(result.hasMore);
        setSectionTotal(result.found);
      } catch {
        if (page === 1) {
          // Fall back to what the home page already has for this section.
          setSectionItems(
            home?.sections.find((s) => s.key === key)?.items ?? [],
          );
          setSectionTotal(null);
        }
        setSectionHasMore(false);
      } finally {
        setSectionLoading(false);
      }
    },
    [near, home],
  );

  useEffect(() => {
    if (!section) return;
    setSectionItems([]);
    setSectionTotal(null);
    loadSection(section, 1);
    // Only reload when the section or location changes, not when `home` refreshes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, near]);

  // Search looks through the home sections plus the newest listings.
  useEffect(() => {
    if (!submittedQuery || searchPool.length > 0) return undefined;
    let cancelled = false;
    setSearchLoading(true);
    (async () => {
      const pages: PublicListing[] = [];
      for (let page = 1; page <= SEARCH_PAGES; page += 1) {
        try {
          // eslint-disable-next-line no-await-in-loop
          const result = await fetchListings({ sort: 'newest', page });
          pages.push(...result.items);
          if (!result.hasMore) break;
        } catch {
          break;
        }
      }
      if (!cancelled) {
        setSearchPool(pages);
        setSearchLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [submittedQuery, searchPool.length]);

  const locate = () => {
    // Browsers refuse geolocation on plain http (other than localhost).
    if (!window.isSecureContext || !navigator.geolocation) {
      setLocationStatus('unavailable');
      return;
    }
    setLocationStatus('locating');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const value = `${coords.latitude.toFixed(1)},${coords.longitude.toFixed(1)}`;
        localStorage.setItem(NEAR_KEY, value);
        setNear(value);
        setLocationStatus('idle');
        refresh(value);
      },
      () => setLocationStatus('denied'),
      { maximumAge: 600_000, timeout: 10_000 },
    );
  };

  const clearLocation = () => {
    localStorage.removeItem(NEAR_KEY);
    setNear(null);
    setLocationStatus('idle');
    refresh(null);
  };

  const closeGate = useCallback(() => setGate(null), []);
  const openLikeGate = useCallback(() => setGate('like'), []);
  const closePreview = useCallback(() => setPreview(null), []);

  const nearbyCity =
    home?.sections.find((s) => s.key === 'nearby')?.items[0]?.city ?? null;
  const locationLabel = near ? (nearbyCity ?? t.nearYou) : null;

  const dealFilter = matchesDeal(deal);
  const sections = (home?.sections ?? [])
    .map((s) => ({ ...s, items: s.items.filter(dealFilter) }))
    .filter((s) => s.items.length > 0)
    .sort((a, b) => Number(b.key === 'popular') - Number(a.key === 'popular'));

  const searchResults = useMemo(() => {
    const needle = normalize(submittedQuery);
    if (!needle) return [];
    const pool = uniqueById([
      ...(home?.sections.flatMap((s) => s.items) ?? []),
      ...searchPool,
    ]);
    return pool.filter((listing) =>
      normalize(
        [listing.title, listing.subtitle, listing.city]
          .filter(Boolean)
          .join(' '),
      ).includes(needle),
    );
  }, [submittedQuery, home, searchPool]);

  const homeHref = language === 'en' ? '/' : '/nl/';
  const seeAllHref = (key: SectionKey) =>
    `${homeHref}?section=${key}${deal !== 'any' ? `&deal=${deal}` : ''}`;
  const setDeal = (value: DealFilter) =>
    updateUrl(
      {
        q: submittedQuery || undefined,
        section: section ?? undefined,
        deal: value,
      },
      { replace: true },
    );
  const backToHome = () => updateUrl({ deal });

  const { flow } = t;

  const backButton = (
    <button
      type="button"
      onClick={backToHome}
      className="flex items-center gap-1 rounded-full bg-app-light py-1.5 pl-2 pr-3 text-xs font-medium text-app-dark hover:bg-black/10"
    >
      <ArrowLeftIcon className="size-4" />
      {flow.back}
    </button>
  );

  return (
    <div className="min-h-screen bg-white font-app text-app-dark antialiased">
      <Meta
        title={seo.title}
        description={seo.description}
        canonical={
          language === 'en'
            ? 'https://plantative.com/'
            : 'https://plantative.com/nl/'
        }
      />
      <HomeJsonLd
        language={language}
        listings={uniqueById(sections.flatMap((s) => s.items)).slice(0, 30)}
      />

      <SiteHeader
        language={language}
        onGate={setGate}
        search={{
          query,
          onQueryChange: setQuery,
          onSubmit: () => updateUrl({ q: query.trim() || undefined, deal }),
          deal,
          onDealChange: setDeal,
          locationLabel:
            locationStatus === 'locating'
              ? flow.locating
              : (locationLabel ?? t.everywhere),
          onLocation: locate,
          onClearLocation: near ? clearLocation : undefined,
        }}
      />

      <main className="mx-auto max-w-[2520px] pb-10 pt-3">
        <h1 className="sr-only">{t.heading}</h1>

        {(locationStatus === 'denied' || locationStatus === 'unavailable') && (
          <p
            role="status"
            className="mx-4 mt-3 flex items-start justify-between gap-3 rounded-xl bg-app-warm px-4 py-3 text-sm sm:mx-6 lg:mx-10 xl:mx-20"
          >
            {locationStatus === 'denied'
              ? flow.locationDenied
              : flow.locationUnavailable}
            <button
              type="button"
              onClick={() => setLocationStatus('idle')}
              aria-label={t.quickView.close}
              className="shrink-0 rounded-full p-0.5 hover:bg-black/5"
            >
              <CloseIcon className="size-4" />
            </button>
          </p>
        )}

        {offline && !home && (
          <p className="mx-4 mt-4 rounded-xl bg-app-warm px-4 py-3 text-sm sm:mx-6 lg:mx-10 xl:mx-20">
            {t.offline}
          </p>
        )}

        {submittedQuery && (
          <>
            <ListingGrid
              title={`${t.search.results} “${submittedQuery}”`}
              chip={backButton}
              listings={searchResults.filter(dealFilter)}
              language={language}
              onLike={openLikeGate}
              onOpen={setPreview}
              loading={searchLoading && searchResults.length === 0}
            />
            {!searchLoading &&
              searchResults.filter(dealFilter).length === 0 && (
                <div className="mx-4 -mt-2 rounded-2xl bg-app-light px-5 py-10 text-center sm:mx-6 lg:mx-10 xl:mx-20">
                  <p className="text-base font-semibold">
                    {flow.searchEmptyTitle}
                  </p>
                  <p className="mx-auto mt-1 max-w-md text-sm text-app-grey">
                    {flow.searchEmptyHint}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGate('wanted')}
                      className="rounded-xl bg-main-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-main-600"
                    >
                      {flow.postWanted}
                    </button>
                    <Link
                      href={seeAllHref('fresh')}
                      shallow
                      className="rounded-xl border border-app-border bg-white px-4 py-2.5 text-sm font-semibold text-app-dark hover:bg-black/5"
                    >
                      {flow.browseAll}
                    </Link>
                  </div>
                </div>
              )}
          </>
        )}

        {!submittedQuery && section && (
          <>
            <ListingGrid
              title={
                <>
                  {t.sections[section]}
                  {sectionTotal !== null && (
                    <span className="ml-2 text-base font-normal text-app-grey">
                      {sectionTotal} {flow.listings}
                    </span>
                  )}
                </>
              }
              chip={backButton}
              listings={sectionItems.filter(dealFilter)}
              language={language}
              onLike={openLikeGate}
              onOpen={setPreview}
              loading={sectionLoading && sectionItems.length === 0}
              emptyText={t.empty}
            />
            {sectionHasMore && (
              <div className="flex justify-center px-4 pb-6">
                <button
                  type="button"
                  disabled={sectionLoading}
                  onClick={() => loadSection(section, sectionPage + 1)}
                  className="rounded-xl border border-app-dark px-6 py-3 text-sm font-semibold text-app-dark transition hover:bg-app-light disabled:opacity-50"
                >
                  {sectionLoading ? flow.loading : flow.loadMore}
                </button>
              </div>
            )}
          </>
        )}

        {!submittedQuery &&
          !section &&
          sections.map((s, i) => (
            <ListingRow
              key={s.key}
              title={t.sections[s.key]}
              chip={
                s.key === 'nearby' && locationLabel ? (
                  <span className="flex items-center gap-1 text-sm font-medium text-main-500">
                    <LocationIcon className="size-4" />
                    {locationLabel}
                  </span>
                ) : undefined
              }
              listings={s.items}
              language={language}
              onLike={openLikeGate}
              onOpen={setPreview}
              onEnd={() => setGate('more')}
              onSeeAll={() => setGate('more')}
              priority={i === 0}
            />
          ))}
      </main>

      <Footer language={language} />
      <ListingSheet
        listing={preview}
        language={language}
        onClose={closePreview}
        onLike={openLikeGate}
      />
      <SignInGate reason={gate} language={language} onClose={closeGate} />
    </div>
  );
};
