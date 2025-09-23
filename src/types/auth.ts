export interface LoginCredentials {
  email: string;
  password: string;
  tenantId?: string;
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

export interface ClientInfo {
  tenantId: string;
  tenantName: string;
  isSSO: boolean;
  isTwoFactorEnabled: boolean;
}

export interface ClientListResponse {
  clientInfoList: ClientInfo[];
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: import('@/lib/stores/auth-store').User;
}

export interface AuthError {
  code: string;
  message: string;
  field?: string;
}

export type AuthState = 'idle' | 'loading' | 'authenticated' | 'unauthenticated' | 'error';


export class ClientListResponseDTO {
  clientInfoList: ClientInfoList[];
}

export class ClientInfoList {
  tenantId:           string;
  tenantName:         string;
  isSSO:              boolean;
  isTwoFactorEnabled: boolean;
}


export class LoginResponseDTO {
  accessToken?:  string;
  refreshToken?: string;
  expiresAt?:    Date;
  user?:         User;
}

export class User {
  id:         string;
  name:       string;
  email:      string;
  role:       string;
  tenantId:   string;
  tenantName: string;
  isSystemAdmin?:boolean;
  profilePicture?: string;
}

export class LoginResponsePassBy {
  LoginResponseDTO?: LoginResponseDTO;
}
