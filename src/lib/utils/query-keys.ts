import { useAuthStore } from '@/lib/stores/auth-store';

export function tenantKey(): string {
  return useAuthStore.getState().user?.tenantId ?? '';
}
