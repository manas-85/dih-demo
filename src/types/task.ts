export type Task = {
  type: 'Relocation' | 'Site Acquisition';
  name: string;
  users: {
    name: string;
    avatar?: string;
  }[];
  summary?: boolean;
  my_tasks?: boolean;
  all?: boolean;
  upcoming?: boolean;
  overdue?: boolean;
  completed?: boolean;
};
