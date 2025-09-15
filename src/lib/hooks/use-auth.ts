import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore, useAuth as useAuthState } from '@/lib/stores/auth-store';
import { authService } from '@/lib/api/auth';
import type { LoginCredentials, RegisterData, AuthResponse } from '@/types/auth';

export function useAuth() {
  const auth = useAuthState();
  const { setAuth, clearAuth, setLoading } = useAuthStore();
  const queryClient = useQueryClient();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.login(credentials, credentials.tenantId),
    onMutate: () => {
      setLoading(true);
    },
    onSuccess: (response: AuthResponse) => {
      setAuth({
        token: response.accessToken,
        refreshToken: response.refreshToken,
        expiresAt: new Date(response.expiresAt),
        user: response.user,
      });
      // Invalidate and refetch user-related queries
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
    onError: error => {
      console.error('Login failed:', error);
      setLoading(false);
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: (data: RegisterData) => authService.register(data),
    onMutate: () => {
      setLoading(true);
    },
    onSuccess: (response: AuthResponse) => {
      setAuth({
        token: response.accessToken,
        refreshToken: response.refreshToken,
        expiresAt: new Date(response.expiresAt),
        user: response.user,
      });
      queryClient.invalidateQueries({ queryKey: ['auth'] });
    },
    onError: error => {
      console.error('Registration failed:', error);
      setLoading(false);
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      clearAuth();
      queryClient.clear(); // Clear all cached data on logout
    },
    onError: error => {
      console.error('Logout failed:', error);
      // Still clear auth on logout error
      clearAuth();
      queryClient.clear();
    },
  });

  // Forgot password mutation
  const forgotPasswordMutation = useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      authService.resetPassword(token, password),
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => authService.changePassword(currentPassword, newPassword),
  });

  // Profile query
  const profileQuery = useQuery({
    queryKey: ['auth', 'profile'],
    queryFn: () => authService.getProfile(),
    enabled: auth.isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: Parameters<typeof authService.updateProfile>[0]) =>
      authService.updateProfile(data),
    onSuccess: updatedUser => {
      // Update user in auth store
      useAuthStore.getState().setUser(updatedUser);
      // Invalidate profile query
      queryClient.setQueryData(['auth', 'profile'], updatedUser);
    },
  });

  return {
    // Auth state
    ...auth,

    // Actions - with signIn alias for compatibility with source login page
    login: loginMutation.mutate,
    signIn: loginMutation.mutate, // Alias for compatibility
    register: registerMutation.mutate,
    logout: logoutMutation.mutate,
    forgotPassword: forgotPasswordMutation.mutate,
    resetPassword: resetPasswordMutation.mutate,
    changePassword: changePasswordMutation.mutate,
    updateProfile: updateProfileMutation.mutate,

    // Loading states
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    isSendingPasswordReset: forgotPasswordMutation.isPending,
    isResettingPassword: resetPasswordMutation.isPending,
    isChangingPassword: changePasswordMutation.isPending,
    isUpdatingProfile: updateProfileMutation.isPending,

    // Error states
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    logoutError: logoutMutation.error,
    forgotPasswordError: forgotPasswordMutation.error,
    resetPasswordError: resetPasswordMutation.error,
    changePasswordError: changePasswordMutation.error,
    updateProfileError: updateProfileMutation.error,

    // Profile data
    profile: profileQuery.data,
    isLoadingProfile: profileQuery.isLoading,
    profileError: profileQuery.error,

    // Utility methods
    refetchProfile: profileQuery.refetch,

    // Reset mutations
    resetLoginError: loginMutation.reset,
    resetRegisterError: registerMutation.reset,
    resetForgotPasswordError: forgotPasswordMutation.reset,
    resetResetPasswordError: resetPasswordMutation.reset,
    resetChangePasswordError: changePasswordMutation.reset,
    resetUpdateProfileError: updateProfileMutation.reset,
  };
}
