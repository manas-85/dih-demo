'use client';

import DOMPurify from 'isomorphic-dompurify';
import type { ComponentPropsWithoutRef } from 'react';

DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
    node.setAttribute('rel', 'noopener noreferrer');
  }
});

const SANITIZE_CONFIG: Parameters<typeof DOMPurify.sanitize>[1] = {
  USE_PROFILES: { html: true },
  FORBID_TAGS: ['style', 'script', 'iframe', 'object', 'embed', 'form', 'input'],
  FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur', 'style'],
  ALLOW_DATA_ATTR: false,
  ADD_ATTR: ['target'],
};

interface SafeHtmlProps extends Omit<ComponentPropsWithoutRef<'div'>, 'dangerouslySetInnerHTML' | 'children'> {
  html: string | null | undefined;
  as?: keyof JSX.IntrinsicElements;
}

export function SafeHtml({ html, as: Tag = 'div', ...rest }: SafeHtmlProps) {
  if (!html) {
    return <Tag {...(rest as any)} />;
  }

  const sanitizedHtml = DOMPurify.sanitize(html, SANITIZE_CONFIG);

  // eslint-disable-next-line react/no-danger
  return <Tag dangerouslySetInnerHTML={{ __html: sanitizedHtml }} {...(rest as any)} />;
}

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, SANITIZE_CONFIG) as string;
}

export function stripHtmlToText(html: string): string {
  if (!html) return '';
  const clean = DOMPurify.sanitize(html, { ALLOWED_TAGS: [] });
  const txt = document.createElement('textarea');
  txt.innerHTML = clean;
  return txt.value;
}
