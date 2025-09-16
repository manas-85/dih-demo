export type ProjectStatus = 'Not Started' | 'On Hold' | 'In Progress' | 'Completed';

export type Project = {
  id: number;
  name: string;
  type: string;
  status: ProjectStatus;
  owner: string;
  start_date: Date;
  description: string;
};
