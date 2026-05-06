import { createContext } from 'react';

import type { AuthUser } from 'src/types/user';
import { Issuer } from 'src/lib/utils/auth';

export enum Roles {
  ADMIN = 'admin',
  MANAGER = 'manager',
  TECHNICIAN = 'technician',
}
export interface State {
  isInitialized: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  role: Roles;
}

export const initialState: State = {
  isAuthenticated: false,
  isInitialized: false,
  user: null,
  role: Roles.MANAGER,
};

export interface AuthContextType extends State {
  issuer: Issuer.JWT;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, name: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  forgotPasswordSubmit: (email: string, code: string, newPassword: string) => Promise<void>;
  setRole: (role: Roles) => void;
}

export const AuthContext = createContext<AuthContextType>({
  ...initialState,
  issuer: Issuer.JWT,
  signIn: () => Promise.resolve(),
  signUp: () => Promise.resolve(),
  signOut: () => Promise.resolve(),
  forgotPassword: () => Promise.resolve(),
  forgotPasswordSubmit: () => Promise.resolve(),
  setRole: () => {},
});
