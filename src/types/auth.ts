export interface LoginCredentials {
  email: string;
  password: string;
  tenantId?: string;
  rememberMe?: boolean;
  recaptchaToken?: string;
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
  passwordExpiringSoon: boolean;
  daysUntilPasswordExpiry: number | null;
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
  tenantId: string;
  tenantName: string;
  isSSO: boolean;
  isTwoFactorEnabled: boolean;
}

export class LoginResponseDTO {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: Date;
  user?: User;
  uiMode?: string; 
  passwordExpiringSoon?: boolean;
  daysUntilPasswordExpiry?: number | null;
}

export class User {
  id: string;
  name: string;
  email: string;
  role: string;
  tenantId: string;
  tenantName: string;
  isSystemAdmin?: boolean;
  profilePicture?: string;
  uiMode?: string; // UI mode from backend
}

export class LoginResponsePassBy {
  LoginResponseDTO?: LoginResponseDTO;
}

export interface SignInRequest {
  email: string;
  password: string;
  recaptchaToken?: string;
}

export interface SignInResponse {
  accessToken: string;
}

export interface SignUpRequest {
  email: string;
  name: string;
  password: string;
}

export interface SignUpResponse {
  accessToken: string;
}

export interface MeRequest {
  accessToken: string;
}

export interface MeResponse {
  id: string;
  avatar: string;
  email: string;
  name: string;
  plan: string;
  role?: string;
}

export interface VerifyPasswordRequest {
  userId: string;
  newPassword: string;
  confirmPassword: string;
  accessToken: string;
  tenantId: string;
}

export interface VerifyPasswordResponse {
  message: string;
  updatedAt: string;
}

export interface ResetPasswordRequest {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
  updatedAt: string;
}

export interface VerifyEmailRequest {
  token: string;
  tenantId?: string;
}

export interface VerifyEmailResponse {
  userId: string;
  email: string;
  verifiedAt: string;
  message: string;
  accessToken: string;
  tenantId: string;
}

export interface GetClientListRequest {
  email: string;
}

export interface GetClientListResponse {
  clientInfoList: any[];
  success: boolean;
  message?: string;
}

export interface AccountLockoutError {
  isLocked: boolean;
  lockoutEndTime: string;
  remainingMinutes: number;
  remainingSeconds: number;
  message: string;
}