import { subDays } from 'date-fns';

export interface Attachment {
  id: string;
  type: 'image' | 'file';
  url: string;
}

export interface CheckItem {
  id: string;
  name: string;
  state: 'incomplete' | 'complete';
}

export interface Checklist {
  id: string;
  checkItems: CheckItem[];
  name: string;
}

export interface Comment {
  id: string;
  authorId: string;
  createdAt: number;
  message: string;
}

export interface Task {
  id: string;
  assigneesIds: string[];
  attachments: Attachment[];
  authorId: string;
  checklists: Checklist[];
  columnId: string;
  comments: Comment[];
  description: string | null;
  due: number | null;
  dueText: string | null;
  totalTasks: string | null;
  completedTasks: string | null;
  progress: number | undefined;
  isSubscribed: boolean;
  labels: string[];
  name: string;
  category?: string;
  project?: string;
  status?: string;
  dueDate?: string;
  subCategory?: string | null;
  subCategoryColor?: string | null;
}

export interface Column {
  id: string;
  taskIds: string[];
  name: string;
}

export interface Member {
  id: string;
  avatar: string | null;
  name: string;
}

export interface Board {
  members: Member[];
  columns: Column[];
  tasks: Task[];
}

const now = new Date();

export const mockBoard: Board = {
  members: [
    {
      id: '5e86809283e28b96d2d38537',
      avatar: '/assets/avatars/avatar-anika-visser.png',
      name: 'Alice Spencer',
    },
    {
      id: '5e887a62195cc5aef7e8ca5d',
      avatar: '/assets/avatars/avatar-marcus-finn.png',
      name: 'Mark Cooper',
    },
    {
      id: '5e887ac47eed253091be10cb',
      avatar: '/assets/avatars/avatar-carson-darrin.png',
      name: 'James Brooks',
    },
    {
      id: 'ShaneButler',
      avatar: '/assets/avatars/avatar-carson-darrin.png',
      name: 'Shane Butler',
    },
    {
      id: '5e887b209c28ac3dd97f6db5',
      avatar: '/assets/avatars/avatar-fran-perez.png',
      name: 'Rufus Perterson',
    },
    {
      id: '5e887b7602bdbc4dbb234b27',
      avatar: '/assets/avatars/avatar-jie-yan-song.png',
      name: 'Olivia Thomas',
    },
    {
      id: 'GraceRussell',
      avatar: '/assets/avatars/avatar-jie-yan-song.png',
      name: 'Grace Russell',
    },
  ],
  columns: [
    {
      id: '5e849c39325dc5ef58e5a5db',
      taskIds: ['todo-1', 'todo-2', 'todo-3'],
      name: 'To-Do',
    },
    {
      id: '5e849c2b38d238c33e516755',
      taskIds: [
        'inprogress-2',
        '5e849ca7d063dc3830d4b49c',
        '5e849c9e34ee93bc7255c599',
        'taskPending',
        'inprogress-1',
      ],
      name: 'In Progress',
    },
    {
      id: '5e849c2b38d238c33e5146755',
      taskIds: ['5e849cb5d0c6e8894451fdfa'],
      name: 'Pending Approval',
    },
    {
      id: 'columnPending',
      taskIds: ['5e849c8708bd72683b454747', '5e849c90fabe1f1f4b3557f6', '5e849c977ef6265938bfd90b'],
      name: 'Completed',
    },
  ],
  tasks: [
    {
      id: '5e849c8708bd72683b454747',
      assigneesIds: ['5e887a62195cc5aef7e8ca5d'],
      attachments: [
        {
          id: '7191325744eca06bc6ad2219',
          type: 'image',
          url: '/assets/covers/abstract-1-4x3-small.png',
        },
      ],
      authorId: '5e86809283e28b96d2d38537',
      checklists: [
        {
          id: '5e84a8175c48d3f5b1d01972',
          name: 'Update overview page',
          checkItems: [
            {
              id: '5e85af37da584c5e4bd8a06c',
              name: 'Prepare sketch',
              state: 'complete',
            },
          ],
        },
      ],
      comments: [
        {
          id: '15e849c5a35d4dff4f88ebff6',
          authorId: '5e887ac47eed253091be10cb',
          createdAt: subDays(now, 5).getTime(),
          message: 'This is a comment',
        },
      ],
      columnId: 'columnPending',
      description: 'Start',
      due: null,
      isSubscribed: false,
      labels: ['Business', 'Design'],
      name: 'RAD Center Information',
      category: 'Site Access',
      project: '2',
      status: '8',
      dueDate: 'Jun 6, 2024',
      subCategory: '-',
      subCategoryColor: '#6366F1',
      dueText: null,
      progress: 100,
      totalTasks: '15',
      completedTasks: '15',
    },
    {
      id: '5e849c90fabe1f1f4b3557f6',
      assigneesIds: ['5e887b209c28ac3dd97f6db5'],
      attachments: [],
      authorId: '5e887b209c28ac3dd97f6db5',
      checklists: [],
      columnId: 'columnPending',
      comments: [],
      description: 'Start',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'RFDS',
      category: 'Fleet Management',
      project: '2',
      status: '8',
      dueDate: 'Jun 06, 2024',
      subCategory: 'RAD Center Information',
      subCategoryColor: '#10b981',
      dueText: null,
      progress: 100,
      totalTasks: '15',
      completedTasks: '15',
    },
    {
      id: '5e849c977ef6265938bfd90b',
      assigneesIds: ['5e887ac47eed253091be10cb', 'ShaneButler'],
      attachments: [],
      authorId: '5e887b7602bdbc4dbb234b27',
      checklists: [],
      columnId: 'columnPending',
      comments: [],
      description: 'Due',
      due: null,
      isSubscribed: false,
      labels: [],
      name: 'Power Design',
      category: 'Asset Management',
      project: '2',
      status: '8',
      dueDate: 'Aug 05, 2024',
      subCategory: null,
      subCategoryColor: null,
      dueText: null,
      progress: 100,
      totalTasks: '15',
      completedTasks: '15',
    },
    {
      id: '5e849c9e34ee93bc7255c599',
      assigneesIds: ['5e887b7602bdbc4dbb234b27'],
      attachments: [],
      authorId: '5e887a62195cc5aef7e8ca5d',
      checklists: [],
      columnId: '5e849c2b38d238c33e516755',
      comments: [],
      description: 'Due',
      due: null,
      dueText: null,
      progress: 80,
      totalTasks: '15',
      completedTasks: '12',
      isSubscribed: false,
      labels: [],
      name: 'Power Walk',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: '06 11, 2024',
      subCategory: 'Power Design',
      subCategoryColor: '#6366f1',
    },
    {
      id: '5e849ca7d063dc3830d4b49c',
      assigneesIds: ['5e86809283e28b96d2d38537'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c2b38d238c33e516755',
      comments: [],
      description: 'Due',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Structural Analysis',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Jun 6, 2024',
      subCategory: 'Colo App Submission',
      subCategoryColor: '#6366f1',
      dueText: null,
      progress: 53,
      totalTasks: '15',
      completedTasks: '8',
    },
    {
      id: 'inprogress-2',
      assigneesIds: ['5e887b209c28ac3dd97f6db5'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c2b38d238c33e516755',
      comments: [],
      description: 'Due',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Colo App Submission',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Jun 6, 2024',
      subCategory: 'RFDS',
      subCategoryColor: '#6366f1',
      dueText: null,
      progress: 66,
      totalTasks: '15',
      completedTasks: '10',
    },
    {
      id: '5e849cb5d0c6e8894451fdfa',
      assigneesIds: ['5e887b209c28ac3dd97f6db5'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c2b38d238c33e5146755',
      comments: [],
      description: 'Complete Actual',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Power Installation',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Jun 06, 2024',
      subCategory: 'Power Walk',
      subCategoryColor: '#6366f1',
      dueText: null,
      progress: 93,
      totalTasks: '15',
      completedTasks: '14',
    },
    {
      id: 'taskPending',
      assigneesIds: ['5e887a62195cc5aef7e8ca5d', '5e887b7602bdbc4dbb234b27'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c2b38d238c33e516755',
      comments: [],
      description: 'Complete Actual',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Regulatory Documents',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Jun 06, 2024',
      subCategory: 'Power Installation',
      subCategoryColor: '#6366f1',
      dueText: null,
      progress: 27,
      totalTasks: '15',
      completedTasks: '4',
    },
    {
      id: 'inprogress-1',
      assigneesIds: ['5e887a62195cc5aef7e8ca5d', '5e887b7602bdbc4dbb234b27'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c2b38d238c33e516755',
      comments: [],
      description: 'Complete Actual',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Regulatory Review',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Jul 06, 2024',
      subCategory: 'Regulatory Documents',
      subCategoryColor: '#6366f1',
      dueText: null,
      progress: 55,
      totalTasks: '15',
      completedTasks: '8',
    },
    {
      id: 'todo-1',
      assigneesIds: ['GraceRussell'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c39325dc5ef58e5a5db',
      comments: [],
      description: 'Complete Actual',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Leasing Documents',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Sep 10, 2024',
      subCategory: null,
      subCategoryColor: null,
      dueText: null,
      progress: 0,
      totalTasks: '15',
      completedTasks: '0',
    },
    {
      id: 'todo-2',
      assigneesIds: ['GraceRussell'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c39325dc5ef58e5a5db',
      comments: [],
      description: 'Complete Actual',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Legal Review',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Sep 11, 2024',
      subCategory: null,
      subCategoryColor: null,
      dueText: null,
      progress: 0,
      totalTasks: '15',
      completedTasks: '0',
    },
    {
      id: 'todo-3',
      assigneesIds: ['5e887ac47eed253091be10cb'],
      attachments: [],
      authorId: '5e887ac47eed253091be10cb',
      checklists: [],
      columnId: '5e849c39325dc5ef58e5a5db',
      comments: [],
      description: 'Complete Actual',
      due: null,
      isSubscribed: true,
      labels: [],
      name: 'Lease Execution',
      category: 'Shifting',
      project: '2',
      status: '8',
      dueDate: 'Sep 16, 2024',
      subCategory: 'Legal Review',
      subCategoryColor: '#6366f1',
      dueText: null,
      progress: 0,
      totalTasks: '15',
      completedTasks: '0',
    },
  ],
};
