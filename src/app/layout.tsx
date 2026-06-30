import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { Inter } from 'next/font/google';

import 'src/global.css';

import { NProgress } from 'src/components/nprogress';
import { Layout as RootLayout } from 'src/layouts/root';
import type { Settings } from 'src/types/settings';
import MuiXLicense from './MuiXLicense';

// Force-Dynamic is required otherwise all pages are marked as client-side
// due to the usage of the "cookies" function.
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Augment',
  icons: {
    icon: [
      { rel: 'icon', url: '/assets/augment-logo/tile-icon-logo/T2.png', type: 'image/png', sizes: '24x24' },
      { rel: 'icon', url: '/assets/augment-logo/tile-icon-logo/T2.png', type: 'image/png', sizes: '32x32' },
      { rel: 'icon', url: '/assets/augment-logo/tile-icon-logo/T2.png', type: 'image/png', sizes: '180x180' },
    ],
    apple: {
      rel: 'apple-touch-icon',
      url: '/assets/augment-logo/tile-icon-logo/T2.png',
      type: 'image/png',
      sizes: '180x180',
    },
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

const SETTINGS_STORAGE_KEY = 'app.settings';
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const restoreSettings = async (): Promise<Settings | undefined> => {
  const cookieList = await cookies();

  let value: Settings | undefined;

  if (cookieList.has(SETTINGS_STORAGE_KEY)) {
    try {
      const restored = cookieList.get(SETTINGS_STORAGE_KEY);

      if (restored) {
        value = JSON.parse(restored!.value);
      }
    } catch (err) {
      console.error(err);
      // If stored data is not a strigified JSON this will fail,
      // that's why we catch the error
    }
  }

  return value;
};

interface LayoutProps {
  children: ReactNode;
}

const Layout = async (props: LayoutProps) => {
  const { children } = props;

  const settings = await restoreSettings();

  return (
    <html suppressHydrationWarning>
      <body suppressHydrationWarning className={inter.variable}>
        <RootLayout settings={settings}>
          {children}
          <MuiXLicense />
          <Suspense fallback={null}>
            <NProgress />
          </Suspense>
        </RootLayout>
      </body>
    </html>
  );
};

export default Layout;
