export function getDynamicData<T>(role: string, managerData: T, technicianData: T): T | undefined {
  if (role === 'manager') return managerData;
  if (role === 'technician') return technicianData;
}
