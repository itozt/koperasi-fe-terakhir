'use client';
import { usePathname } from 'next/navigation';
import Script from 'next/script';

interface BreadcrumbItem {
  name: string;
  item: string;
}

interface Props {
  organizationSchema?: boolean;
  websiteSchema?: boolean;
  webPageSchema?: boolean;
  breadcrumbSchema?: {
    items: BreadcrumbItem[];
  };
  title?: string;
  description?: string;
  logoUrl?: string;
  sameAs?: string[];
}

const siteConfig = {
  title: 'Enterprise Resource Planning System',
  description:
    'A starter for Next.js, Tailwind CSS, and TypeScript with Absolute Import, Seo, Link component, pre-configured with Husky',
  url: 'https://tsnext-tw.thcl.dev',
};

export default function JsonLd({
  organizationSchema = true,
  websiteSchema = true,
  webPageSchema = true,
  breadcrumbSchema,
  title,
  description,
  logoUrl = '/favicon/favicon-32x32.png',
  sameAs = [],
}: Props) {
  const pathname = usePathname();
  const url = `${siteConfig.url}${pathname}`;

  return (
    <>
      {organizationSchema && (
        <Script
          id='ld-org'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: siteConfig.title,
              alternateName: siteConfig.title,
              url: siteConfig.url,
              logo: logoUrl,
              sameAs,
            }),
          }}
        />
      )}

      {websiteSchema && (
        <Script
          id='ld-website'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              url: siteConfig.url,
              name: siteConfig.title,
              alternateName: siteConfig.title,
              description: siteConfig.description,
              potentialAction: {
                '@type': 'SearchAction',
                target: `${siteConfig.url}/search?q={search_term_string}`,
                'query-input': 'required name=search_term_string',
              },
            }),
          }}
        />
      )}

      {webPageSchema && title && description && (
        <Script
          id='ld-webpage'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebPage',
              url,
              name: title,
              description,
              inLanguage: 'en',
              isPartOf: { '@type': 'WebSite', url: siteConfig.url },
              image: [`${siteConfig.url}/images/og.jpg`],
            }),
          }}
        />
      )}

      {breadcrumbSchema && (
        <Script
          id='ld-breadcrumb'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: breadcrumbSchema.items.map((item, idx) => ({
                '@type': 'ListItem',
                position: idx + 1,
                name: item.name,
                item: item.item,
              })),
            }),
          }}
        />
      )}
    </>
  );
}
