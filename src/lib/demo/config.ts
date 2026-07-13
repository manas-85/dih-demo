export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

export const DEMO_USER = {
  id: 'demo-user-001',
  email: 'sara.chen@dih.com',
  name: 'Sara Chen',
  role: 'admin',
  tenantId: 'dih-demo-tenant',
  tenantName: 'Digital Infrastructure Holdings',
  profilePicture: undefined,
  isSystemAdmin: true,
  uiMode: 'All' as const,
};

export const DEMO_TOKEN = 'demo-jwt-token-static-deployment';
export const DEMO_REFRESH_TOKEN = 'demo-refresh-token-static';
