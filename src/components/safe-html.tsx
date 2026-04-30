'use client';

import DOMPurify from 'isomorphic-dompurify';
import type { ComponentPropsWithoutRef } from 'react';

interface SafeHtmlProps extends Omit<ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML' | 'children'> {
  html: string;
  as?: keyof JSX.IntrinsicElements;
}

export function SafeHtml({ html, as: Tag = 'div', ...rest }: SafeHtmlProps) {
  const sanitizedHtml = DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
  });

  return <Tag dangerouslySetInnerHTML={{ __html: sanitizedHtml }} {...(rest as any)} />;
}
