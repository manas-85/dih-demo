import type { FC } from 'react';
import Image from 'next/image';

type Extension =
  | 'jpeg'
  | 'jpg'
  | 'mp4'
  | 'pdf'
  | 'png'
  | 'avi'
  | 'mov'
  | 'wmv'
  | 'flv'
  | 'mkv'
  | 'webm'
  | 'doc'
  | 'docx'
  | 'xls'
  | 'xlsx'
  | 'ppt'
  | 'pptx'
  | 'txt'
  | string;

const icons: Record<Extension, any> = {
  // Images
  jpeg: '/assets/icons/icon-jpg.svg',
  jpg: '/assets/icons/icon-jpg.svg',
  png: '/assets/icons/icon-png.svg',
  svg: '/assets/icons/icon-svg.svg',
  // Videos
  mp4: '/assets/icons/icon-mp4.svg',
  avi: '/assets/icons/icon-mp4.svg',
  mov: '/assets/icons/icon-mp4.svg',
  wmv: '/assets/icons/icon-mp4.svg',
  flv: '/assets/icons/icon-mp4.svg',
  mkv: '/assets/icons/icon-mp4.svg',
  webm: '/assets/icons/icon-mp4.svg',
  // Documents
  pdf: '/assets/icons/icon-pdf.svg',
  doc: '/assets/icons/icon-document.svg',
  docx: '/assets/icons/icon-document.svg',
  xls: '/assets/icons/icon-document.svg',
  xlsx: '/assets/icons/icon-document.svg',
  ppt: '/assets/icons/icon-document.svg',
  pptx: '/assets/icons/icon-document.svg',
  txt: '/assets/icons/icon-document.svg',
};

interface FileIconProps {
  extension?: Extension | null;
}

export const FileIcon: FC<FileIconProps> = props => {
  const { extension } = props;

  let icon: string;

  if (!extension) {
    icon = '/assets/icons/icon-other.svg';
  } else {
    icon = icons[extension] || '/assets/icons/icon-other.svg';
  }

  return <Image src={icon} alt="" aria-hidden="true" width={24} height={24} unoptimized={icon.endsWith('.svg')} />;
};
