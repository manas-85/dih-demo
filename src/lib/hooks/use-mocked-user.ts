import type { User } from 'src/types/user';
import { users } from 'src/app/api/auth/data';

export const useMockedUser = (): User => {
  // To get the user from the authContext, you can use
  // `const { user } = useAuth();`
  // For now, return the first user from the data.ts file
  return users[0];
};
