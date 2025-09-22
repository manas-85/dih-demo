export interface WorkOrder {
  id: string;
  location: string;
  project: string;
  workflow: string;
  status: 'In Progress';
  planned_date: Date;
  users: { name: string; avatar?: string }[];
}
