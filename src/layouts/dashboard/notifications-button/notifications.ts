import { subDays, subHours } from 'date-fns';

export interface Notification {
  id: string;
  author?: string;
  avatar?: string;
  company?: string;
  createdAt: number;
  description?: string;
  startText?: string;
  endText?: string;
  job?: string;
  link?: string;
  linkEnd?: string;
  title?: string;
  read?: boolean;
  type: string;
  date?: number | string;
  bgColor?: string;
}

const now = new Date();

export const notifications: Notification[] = [
  {
    id: '1',
    author: 'Eva Wilson',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    date: '7/22/2024 - 11:41 AM',
    link: 'T00500',
    startText: 'commented on ticket',
    endText: ': Backhaul Troubleshooting',
    read: false,
    createdAt: subHours(now, 2).getTime(),
    type: 'ff_style',
    bgColor: '#FFDDC1',
  },
  {
    id: '2',
    author: 'Sara Miller',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    date: '7/18/2024 - 09:41 AM',
    link: 'T00408',
    startText: 'assigned you a new ticket,',
    endText: ': Site Access Management',
    read: false,
    createdAt: subHours(now, 2).getTime(),
    type: 'ff_style',
    bgColor: '#F9EBB2',
  },
  {
    id: '3',
    author: 'Mark Cooper',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    date: '7/18/2024 - 02:41 PM',
    link: 'Colo App Submission',
    linkEnd: '5G RAN Deployment',
    startText: 'accepted the task',
    endText: ' in the project ',
    read: true,
    createdAt: subHours(now, 2).getTime(),
    type: 'ff_style',
    bgColor: '#FFD1DC',
  },
  {
    id: '4',
    author: 'Brandon Williams',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    date: '7/11/2024 - 05:15 PM',
    link: 'Fiber Deployment',
    startText: 'uploaded documents to the project',
    read: true,
    createdAt: subHours(now, 2).getTime(),
    type: 'ff_style',
    bgColor: '#C9E4E7',
  },
  {
    id: '5',
    author: 'David Taylor',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    date: '6/30/2024 - 04:18 PM',
    link: 'RAD Center Information',
    linkEnd: '5G RAN Deployment',
    startText: 'completed the task',
    endText: ' in the project ',
    read: true,
    createdAt: subHours(now, 2).getTime(),
    type: 'ff_style',
    bgColor: '#D4A5A5',
  },
  /* {
    id: '5e8883f1b51cc1956a5a1ec0',
    author: 'Eva Wilson',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    createdAt: subHours(now, 2).getTime(),
    job: 'T00500:',
    description: 'commented on ticket T00500: Backhaul Troubleshooting',
    read: true,
    type: 'job_add',
  },
  {
    id: 'bfb21a370c017acc416757c7',
    author: 'Jie Yang Song',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    createdAt: subHours(now, 2).getTime(),
    job: 'Senior Golang Backend Engineer',
    read: false,
    type: 'job_add',
  },
  {
    id: '20d9df4f23fff19668d7031c',
    createdAt: subDays(now, 1).getTime(),
    description: 'Logistics management is now available',
    read: true,
    type: 'new_feature',
  },
  {
    id: '5e8883fca0e8612044248ecf',
    author: 'Jie Yang Song',
    avatar: '/assets/avatars/avatar-jie-yan-song.png',
    company: 'Augmastic Inc',
    createdAt: subHours(now, 2).getTime(),
    read: false,
    type: 'company_created',
  }, */
];
