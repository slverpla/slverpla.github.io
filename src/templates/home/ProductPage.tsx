import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Meta } from '@/layout/Meta';
import { Footer } from '@/templates/Footer';
import type { PublicListing } from '@/utils/publicApi';
import { fetchListing } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';
import { translations } from '@/utils/translations';

import { ArrowLeftIcon } from './AppIcons';
import type { GateReason } from './homeTypes';
import { homeText } from './homeTypes';
import { ListingDetails } from './ListingDetails';
import { SignInGate } from './SignInGate';
import { SiteHeader } from './SiteHeader';

type State =
  | { status: 'loading' }
  | { status: 'ready'; listing: PublicListing }
  | { status: 'gone' }
  | { status: 'offline' };

/**
 * `/product/{id}/` is one exported page that Cloudflare Pages serves for every id
 * (`public/_redirects`), so the id comes from the address bar, not the build.
 */
function listingIdFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/product\/([^/]+)\/?$/);
  if (!match?.[1] || match[1] === '_') return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

const browserLanguage = (): Language =>
  navigator.languages?.some((l) => l.toLowerCase().startsWith('nl')) ||
  navigator.language?.toLowerCase().startsWith('nl')
    ? 'nl'
    : 'en';

const ProductJsonLd = ({ listing }: { listing: PublicListing }) => (
  <Head>
    <script
      type="application/ld+json"
      key="product-jsonld"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: listing.title,
          url: listing.url,
          ...(listing.subtitle ? { description: listing.subtitle } : {}),
          ...(listing.image ? { image: listing.image.large } : {}),
          ...(listing.price !== null
            ? {
                offers: {
                  '@type': 'Offer',
                  price: listing.price.toFixed(2),
                  priceCurrency: listing.currency,
                  availability: 'https://schema.org/InStock',
                  url: listing.url,
                  ...(listing.city
                    ? {
                        availableAtOrFrom: {
                          '@type': 'Place',
                          name: listing.city,
                        },
                      }
                    : {}),
                },
              }
            : {}),
        }).replace(/</g, '\\u003c'),
      }}
    />
  </Head>
);

export const ProductPage = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [state, setState] = useState<State>({ status: 'loading' });
  const [gate, setGate] = useState<GateReason | null>(null);

  useEffect(() => {
    setLanguage(browserLanguage());
    const id = listingIdFromPath(window.location.pathname);
    if (!id) {
      setState({ status: 'gone' });
      return undefined;
    }
    let cancelled = false;
    fetchListing(id)
      .then((listing) => {
        if (cancelled) return;
        setState(listing ? { status: 'ready', listing } : { status: 'gone' });
      })
      .catch(() => !cancelled && setState({ status: 'offline' }));
    return () => {
      cancelled = true;
    };
  }, []);

  const t = homeText(language);
  const seo = translations[language].seo.home;
  const homeHref = language === 'en' ? '/' : '/nl/';
  const listing = state.status === 'ready' ? state.listing : null;

  return (
    <div className="min-h-screen bg-white font-app text-app-dark antialiased">
      <Meta
        title={listing ? `${listing.title} | Plantative` : seo.title}
        description={
          listing
            ? [listing.subtitle, listing.city].filter(Boolean).join(' · ') ||
              seo.description
            : seo.description
        }
        canonical={listing?.url}
      />
      {state.status === 'gone' && (
        <Head>
          <meta name="robots" content="noindex" key="robots" />
        </Head>
      )}
      {listing && <ProductJsonLd listing={listing} />}

      <SiteHeader language={language} onGate={setGate} />

      <main className="mx-auto max-w-5xl px-4 pb-12 pt-4 sm:px-6">
        <Link
          href={homeHref}
          className="inline-flex items-center gap-1 rounded-full bg-app-light py-1.5 pl-2 pr-3 text-xs font-medium text-app-dark hover:bg-black/10"
        >
          <ArrowLeftIcon className="size-4" />
          {t.product.back}
        </Link>

        {state.status === 'loading' && (
          <p role="status" className="mt-10 text-center text-sm text-app-grey">
            {t.product.loading}
          </p>
        )}

        {listing && (
          <article className="mt-4 flex flex-col overflow-hidden rounded-2xl border border-app-border bg-white sm:flex-row">
            <ListingDetails
              listing={listing}
              language={language}
              headingId="product-title"
              heading="h1"
            />
          </article>
        )}

        {(state.status === 'gone' || state.status === 'offline') && (
          <div className="mt-6 rounded-2xl bg-app-light px-5 py-12 text-center">
            <h1 className="text-lg font-semibold">
              {state.status === 'gone'
                ? t.product.goneTitle
                : t.product.offline}
            </h1>
            {state.status === 'gone' && (
              <p className="mx-auto mt-1 max-w-md text-sm text-app-grey">
                {t.product.goneBody}
              </p>
            )}
            <Link
              href={homeHref}
              className="mt-5 inline-block rounded-xl bg-main-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-main-600"
            >
              {t.product.browse}
            </Link>
          </div>
        )}
      </main>

      <Footer language={language} />
      <SignInGate
        reason={gate}
        language={language}
        onClose={() => setGate(null)}
      />
    </div>
  );
};
