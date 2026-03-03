import { Metadata } from 'next';
import { Nunito_Sans } from 'next/font/google';
import * as React from 'react';

import '@/styles/globals.css';
import 'react-perfect-scrollbar/dist/css/styles.css';

import JsonLd from '@/components/JsonLd';
import ProviderComponent from '@/components/layouts/provider-component';
import { Toaster } from '@/components/ui/sonner';

import { siteConfig } from '@/constant/config';

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  robots: { index: true, follow: true },

  icons: {
    icon: '/favicon/favicon-32x32.png',
    shortcut: '/favicon/favicon-16x16.png',
    apple: '/favicon/apple-touch-icon.png',
  },
  manifest: `/favicon/site.webmanifest`,
  openGraph: {
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.title,
    images: [`${siteConfig.url}/images/og.jpg`],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: [`${siteConfig.url}/images/og.jpg`],
  },
};

const nunito = Nunito_Sans({
  weight: ['300', '400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-nunito',
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en' data-scroll-behavior='smooth' suppressHydrationWarning>
      <head />
      <body className={`${nunito.variable} font-sans antialiased`}>
        <JsonLd
          organizationSchema={true}
          websiteSchema={true}
          webPageSchema={false}
          logoUrl='/favicon/favicon-32x32.png'
        />
        <ProviderComponent>
          {children}
          <Toaster />
        </ProviderComponent>
      </body>
    </html>
  );
}
