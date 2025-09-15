import type { FC } from 'react';
import Head from 'next/head';

interface SeoProps {
  title?: string;
}

export const Seo: FC<SeoProps> = (props) => {
  const { title } = props;

  const fullTitle = title ? title + ' | Augment' : 'Augment';

  return (
    <Head>
      <title>{fullTitle}</title>
    </Head>
  );
};
