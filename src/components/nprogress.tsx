'use client';

import * as React from 'react';
import NProgress from 'nprogress';
import { usePathname, useSearchParams } from 'next/navigation';

function CustomNProgress(): React.ReactElement | null {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    NProgress.configure({ showSpinner: false });
  }, []);

  // Complete the bar when App Router navigation finishes.
  React.useEffect(() => {
    NProgress.done();
  }, [pathname, searchParams]);

  React.useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      const next = `${url.pathname}${url.search}`;
      const current = `${window.location.pathname}${window.location.search}`;
      if (next !== current) {
        NProgress.start();
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return null;
}

export { CustomNProgress as NProgress };
