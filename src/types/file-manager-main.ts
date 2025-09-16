export type ItemType = 'file' | 'folder';

export interface ItemMain {
  id: string;
  author?: {
    avatar?: string;
    name?: string;
  };
  project?: string;
  createdAt?: number | null;
  extension?: string;
  isFavorite?: boolean;
  isPublic?: boolean;
  items?: ItemMain[];
  itemsCount?: number;
  name: string;
  shared?: {
    avatar?: string;
    name?: string;
  }[];
  size: number;
  tags?: string[];
  type: ItemType;
  updatedAt?: number | null;
}
