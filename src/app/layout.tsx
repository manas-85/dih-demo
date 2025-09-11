import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { QueryProvider } from '@/providers/query-provider';
import { ThemeProvider } from '@/providers/theme-provider';
import MuiXLicense from '@/lib/config/mui-license';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Augment UI - Enterprise Web Application',
  description: 'Event-Driven Frontend Foundation built with Next.js',
  keywords: ['enterprise', 'web application', 'augment', 'dashboard'],
  authors: [{ name: 'Augment Team' }],
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: 'Augment UI',
    description: 'Event-Driven Frontend Foundation built with Next.js',
    siteName: 'Augment UI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Augment UI',
    description: 'Event-Driven Frontend Foundation built with Next.js',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="theme-color" content="#1976d2" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={inter.className}>
        <QueryProvider>
          <ThemeProvider>
            <MuiXLicense />
            <a href="#main-content" className="sr-only focus:not-sr-only">
              Skip to main content
            </a>
            <div id="root">
              <main id="main-content">{children}</main>
            </div>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}