export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'https://api.plantative.com'
).replace(/\/$/, '');

export const CATEGORY_KEYS = [
  'plants',
  'cuttings',
  'seeds',
  'produce',
  'tools',
] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export type SectionKey =
  | 'nearby'
  | 'fresh'
  | 'popular'
  | 'cuttings'
  | 'produce';

export interface PublicListing {
  id: string;
  title: string;
  subtitle: string | null;
  type: 'plant' | 'seed' | 'produce' | 'tool' | 'other';
  price: number | null;
  currency: 'EUR';
  city: string | null;
  canBeShipped: boolean;
  likes: number;
  /** medium is 500 px wide, large 1000 px. */
  image: { medium: string; large: string } | null;
  withinKm: number | null;
  url: string;
}

export interface PublicHome {
  sections: {
    key: SectionKey;
    category: CategoryKey | null;
    items: PublicListing[];
  }[];
  categories: { key: CategoryKey; count: number }[];
  generatedAt: string;
}

export interface PublicListings {
  items: PublicListing[];
  page: number;
  found: number;
  hasMore: boolean;
  generatedAt: string;
}

export interface ListingsQuery {
  category?: CategoryKey;
  sort?: 'newest' | 'popular' | 'nearby';
  near?: string;
  page?: number;
}

async function getJson<T>(path: string, timeoutMs = 8000): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`${path} returned ${res.status}`);
  return (await res.json()) as T;
}

export function fetchHome(near?: string): Promise<PublicHome> {
  const query = near ? `?near=${encodeURIComponent(near)}` : '';
  return getJson<PublicHome>(`/v1/public/home${query}`);
}

export function fetchListings(query: ListingsQuery): Promise<PublicListings> {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined) params.set(key, String(value));
  });
  const qs = params.toString();
  return getJson<PublicListings>(`/v1/public/listings${qs ? `?${qs}` : ''}`);
}

/** One listing, or null when it doesn't exist or is no longer listed. */
export async function fetchListing(id: string): Promise<PublicListing | null> {
  const res = await fetch(
    `${API_URL}/v1/public/listings/${encodeURIComponent(id)}`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`listing returned ${res.status}`);
  return (await res.json()) as PublicListing;
}

export interface HomeSnapshot {
  home: PublicHome | null;
}

export async function fetchHomeSnapshot(): Promise<HomeSnapshot> {
  try {
    return { home: await fetchHome() };
  } catch {
    return { home: null };
  }
}
