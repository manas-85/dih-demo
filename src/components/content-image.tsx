import type { CSSProperties } from 'react';
import Image from 'next/image';

export const CONTENT_IMAGE_SIZES = {
  hero: '100vw',
  card: '(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 33vw',
  modal: '(max-width: 600px) 90vw, (max-width: 1200px) 60vw, 480px',
  tableThumbnail: '(max-width: 900px) 15vw, 45px',
} as const;

type ContentImageSizePreset = keyof typeof CONTENT_IMAGE_SIZES;

interface ContentImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  style?: CSSProperties;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  sizePreset?: ContentImageSizePreset;
  /**
   * Use native img for documented edge-cases only.
   * Example: SVG file-type icons where optimization is unnecessary.
   */
  edgeCaseReason?: string;
}

const isSvgSource = (src: string) => /\.svg($|\?)/i.test(src);
const isDataSource = (src: string) => src.startsWith('data:');

export function ContentImage({
  src,
  alt,
  sizePreset = 'card',
  edgeCaseReason,
  width,
  height,
  className,
  style,
  loading,
  priority,
}: ContentImageProps) {
  const useNativeImage = Boolean(edgeCaseReason) || isSvgSource(src) || isDataSource(src);

  if (useNativeImage) {
    return (
      <img
        src={src}
        alt={alt}
        width={typeof width === 'number' ? width : undefined}
        height={typeof height === 'number' ? height : undefined}
        loading={loading ?? 'lazy'}
        className={className}
        style={style}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      priority={priority}
      sizes={CONTENT_IMAGE_SIZES[sizePreset]}
      className={className}
      style={style}
    />
  );
}
