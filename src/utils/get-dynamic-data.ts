import { Roles } from 'src/contexts/auth/jwt/auth-context';

export function getDynamicData<T>(role: Roles, managerData: T, technicianData: T): T | undefined {
  if (role === Roles.MANAGER) return managerData;
  if (role === Roles.TECHNICIAN) return technicianData;
}
