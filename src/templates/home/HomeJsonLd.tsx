import Head from 'next/head';

import type { PublicListing } from '@/utils/publicApi';
import type { Language } from '@/utils/translations';

interface HomeJsonLdProps {
  language: Language;
  listings: PublicListing[];
}

const SITE = 'https://plantative.com';

export const HomeJsonLd = ({ language, listings }: HomeJsonLdProps) => {
  const home = language === 'en' ? `${SITE}/` : `${SITE}/nl/`;

  const graph = [
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      name: 'Plantative',
      url: home,
      inLanguage: language,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${home}?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'ItemList',
      name:
        language === 'en'
          ? 'Plants and cuttings for sale or swap'
          : 'Planten en stekjes te koop of te ruil',
      numberOfItems: listings.length,
      itemListElement: listings.map((listing, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: listing.url,
        item: {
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
        },
      })),
    },
  ];

  return (
    <Head>
      <script
        type="application/ld+json"
        key="home-jsonld"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': graph,
          }).replace(/</g, '\\u003c'),
        }}
      />
    </Head>
  );
};
