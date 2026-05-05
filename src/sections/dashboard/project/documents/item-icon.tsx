import type { FC } from 'react';
import Image from 'next/image';

import { FileIcon } from 'src/components/file-icon';
import type { ItemType } from 'src/types/file-manager';

interface ItemIconProps {
  extension?: string;
  type: ItemType;
}

export const ItemIcon: FC<ItemIconProps> = (props) => {
  const { type, extension } = props;

  return type === 'folder' ? (
    <Image src="/assets/icons/icon-folder.svg" alt="" aria-hidden="true" width={24} height={24} unoptimized />
  ) : (
    <FileIcon extension={extension} />
  );
};
