import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { DEMO_MODE } from './config';

const emptyPage = (items: any[] = []) => ({
  data: {
    content: items,
    totalElements: items.length,
    totalPages: 1,
    size: 25,
    number: 0,
  },
});

const ok = (data: any) => ({ data });

type RouteHandler = (url: string, config: InternalAxiosRequestConfig) => any;

const routes: Array<{ pattern: RegExp; handler: RouteHandler }> = [];

function route(pattern: RegExp, handler: RouteHandler) {
  routes.push({ pattern, handler });
}

// ── Generic paginated list fallback ────────────────────────────────────────
const fallbackResponse = () => emptyPage([]);

// ── Auth ────────────────────────────────────────────────────────────────────
route(/\/auth\//, () =>
  ok({
    accessToken: 'demo-token',
    refreshToken: 'demo-refresh',
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
    user: {
      id: 'demo-user-001',
      email: 'sara.chen@dih.com',
      name: 'Sara Chen',
      role: 'admin',
      tenantId: 'dih-demo-tenant',
      tenantName: 'Digital Infrastructure Holdings',
    },
  })
);

// ── User access / profile ──────────────────────────────────────────────────
route(/\/users\/access/, () => ok({ workspaces: [1] }));
route(/\/users\/profile/, () =>
  ok({
    id: 'demo-user-001',
    email: 'sara.chen@dih.com',
    name: 'Sara Chen',
    role: 'admin',
  })
);
route(/\/users/, () => emptyPage([]));

// ── Notifications ──────────────────────────────────────────────────────────
route(/\/notifications/, () => ok({ notifications: [], unreadCount: 2 }));

// ── Audit log ──────────────────────────────────────────────────────────────
route(/\/audit/, () =>
  emptyPage([
    {
      id: '1',
      action: 'LOGIN',
      user: 'Sara Chen',
      email: 'sara.chen@dih.com',
      timestamp: new Date().toISOString(),
      ipAddress: '192.168.1.100',
      details: 'Successful login',
      module: 'Auth',
    },
    {
      id: '2',
      action: 'VIEW_DEAL',
      user: 'Sara Chen',
      email: 'sara.chen@dih.com',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      ipAddress: '192.168.1.100',
      details: 'Viewed deal KESTREL',
      module: 'Hub',
    },
    {
      id: '3',
      action: 'UPDATE_CONTACT',
      user: 'James Morton',
      email: 'j.morton@dih.com',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      ipAddress: '192.168.1.101',
      details: 'Updated contact Latham & Watkins',
      module: 'Atlas',
    },
  ])
);

// ── Catch-all ──────────────────────────────────────────────────────────────
function matchRoute(url: string, config: InternalAxiosRequestConfig): any {
  for (const { pattern, handler } of routes) {
    if (pattern.test(url)) {
      return handler(url, config);
    }
  }
  return fallbackResponse();
}

export function installDemoInterceptor(axiosInstance: AxiosInstance): void {
  if (!DEMO_MODE) return;

  axiosInstance.interceptors.request.use((config) => {
    const url = config.url || '';
    const mockData = matchRoute(url, config);

    const adapter = () =>
      Promise.resolve({
        data: mockData,
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config,
      });

    config.adapter = adapter as any;
    return config;
  });
}
