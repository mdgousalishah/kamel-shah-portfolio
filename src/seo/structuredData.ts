/**
 * Build-time JSON-LD for search engines and AI answer engines (AEO / GEO).
 * Generated from the same content the pages render, so schema and visible text never drift apart.
 */
import { FAQ, SERVICES } from '../pages/hire/content';

const SITE = 'https://kamel-shah-portfolio.vercel.app';
const PERSON = { '@id': `${SITE}/#person` };

const json = (data: unknown) =>
  `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, '\\u003c')}\n</script>`;

export function hireSchema(): string {
  return json({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': `${SITE}/hire#service`,
        name: 'Kamel Shah — Web Development',
        url: `${SITE}/hire`,
        description:
          'Freelance web developer in Parbhani, Maharashtra, building business websites, online stores, school and institution sites, digital invitation websites and React web apps.',
        founder: PERSON,
        image: `${SITE}/og-image.jpg`,
        email: 'kamelshah2003@gmail.com',
        address: { '@type': 'PostalAddress', addressLocality: 'Parbhani', addressRegion: 'Maharashtra', addressCountry: 'IN' },
        areaServed: [{ '@type': 'Country', name: 'India' }],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Web development services',
          itemListElement: SERVICES.map((s) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: s.title, description: s.line, provider: PERSON },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE}/hire#faq`,
        mainEntity: FAQ.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  });
}

export function leagueSchema(): string {
  return json({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${SITE}/league#app`,
    name: 'Football League Tools',
    url: `${SITE}/league`,
    applicationCategory: 'SportsApplication',
    operatingSystem: 'Any (runs in the browser)',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    description:
      'Free browser tools for football organisers and committees: player rating cards, an automatic points table, fixture generation, match and result posters, and WhatsApp-ready messages.',
    featureList: [
      'Player rating cards',
      'Automatic points table',
      'Round-robin fixture generator',
      'Next-match and result posters',
      'WhatsApp sharing',
    ],
    author: PERSON,
  });
}
