export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface ResetPasswordData {
  email: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  expiresAt: string;
  user: import('@/lib/stores/auth-store').User;
}

export interface AuthError {
  code: string;
  message: string;
  field?: string;
}

export type AuthState = 
  | 'idle' 
  | 'loading' 
  | 'authenticated' 
  | 'unauthenticated' 
  | 'error';