import { Task } from 'src/types/task';

export const tasks: Task[] = [
  {
    type: 'Relocation',
    name: 'Relocation Request',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Johnathan Doe',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    summary: true,
    all: true,
  },
  {
    type: 'Relocation',
    name: 'Site Acquisition',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    summary: true,
    all: true,
    overdue: true,
    completed: true,
  },
  {
    type: 'Site Acquisition',
    name: 'LOS Survey',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    summary: true,
    all: true,
    completed: true,
  },
  {
    type: 'Site Acquisition',
    name: 'Verify LOS',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Johnathan Doe',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    summary: true,
    all: true,
    completed: true,
  },
  {
    type: 'Site Acquisition',
    name: 'SAF',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Johnathan Doe',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    summary: true,
    all: true,
    overdue: true,
  },
  {
    type: 'Site Acquisition',
    name: 'TSSR',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Johnathan Doe',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    all: true,
    overdue: true,
    completed: true,
  },
  {
    type: 'Site Acquisition',
    name: 'TSSR',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Johnathan Doe',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    my_tasks: true,
    all: true,
    upcoming: true,
  },
  {
    type: 'Relocation',
    name: 'TSSR',
    users: [
      {
        name: 'Dilshad Taimoor',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Johnathan Doe',
        avatar: '/assets/avatars/avatar-fran-perez.png',
      },
      {
        name: 'Kathy Leith',
      },
    ],
    all: true,
    upcoming: true,
  },
];
