export interface User {
  id: string;
  avatar?: string;
  email?: string;
  name?: string;
  plan?: string;
  password?: string;

  [key: string]: any;
}
