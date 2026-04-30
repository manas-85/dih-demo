'use client';

import DOMPurify from 'isomorphic-dompurify';
import type { ComponentPropsWithoutRef } from 'react';

interface SafeHtmlProps extends Omit<ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML' | 'children'> {
  html: string;
  as?: keyof JSX.IntrinsicElements;
}

export function SafeHtml({ html, as: Tag = 'div', ...rest }: SafeHtmlProps) {
  return <Tag dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} {...(rest as any)} />;
}
