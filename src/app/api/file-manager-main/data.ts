import { subDays, subHours, subMinutes } from 'date-fns';

import type { ItemMain } from 'src/types/file-manager-main';

const now = new Date();

export const itemsMain: ItemMain[] = [
  {
    id: '719a07ce8e46dee2388d411c',
    author: {
      avatar: '/assets/avatars/avatar-alcides-antonio.png',
      name: 'Alcides Antonio',
    },
    project: 'Project Plan Document',
    createdAt: subMinutes(now, 15).getTime(),
    isFavorite: false,
    isPublic: false,
    items: [],
    itemsCount: 12,
    name: 'Project Plan Documents',
    shared: [
      {
        avatar: '/assets/avatars/avatar-anika-visser.png',
        name: 'Anika Visser',
      },
      {
        avatar: '/assets/avatars/avatar-miron-vitold.png',
        name: 'Miron Vitold',
      },
    ],
    size: 528381242,
    tags: ['Business', 'Work', 'Homework', 'Cats', 'Holiday', 'Friends'],
    type: 'folder',
    updatedAt: null,
  },
  {
    id: 'ed41ba8be80fac27d08efe3a',
    author: {
      avatar: '/assets/avatars/avatar-alcides-antonio.png',
      name: 'Alcides Antonio',
    },
    project: 'Project Document',
    createdAt: subMinutes(now, 15).getTime(),
    isFavorite: false,
    isPublic: false,
    items: [],
    itemsCount: 8,
    name: 'Project Documents',
    shared: [
      {
        avatar: '/assets/avatars/avatar-anika-visser.png',
        name: 'Anika Visser',
      },
      {
        avatar: '/assets/avatars/avatar-miron-vitold.png',
        name: 'Miron Vitold',
      },
    ],
    size: 1024,
    tags: ['Business', 'Work', 'Homework', 'Cats', 'Holiday', 'Friends'],
    type: 'folder',
    updatedAt: subMinutes(now, 2).getTime(),
  },
];
