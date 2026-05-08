import type { UserInfo } from './common';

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

export interface TaskUserRef extends UserInfo {
  name: string;
  profilePicture?: string;
}

export interface TaskAutocompleteOption {
  id: number | string;
  createdBy: string;
}
