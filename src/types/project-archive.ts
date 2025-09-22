export type ProjectStatusArchive = 'Not Started' | 'On Hold' | 'In Progress' | 'Completed';

export type ProjectArchive = {
  id: number;
  name: string;
  type: string;
  status: ProjectStatusArchive;
  owner: string;
  start_date: Date;
  description: string;
};
