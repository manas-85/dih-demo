import { http, HttpResponse } from 'msw';
import { UserFactory } from '../factories/user.factory';

export const handlers = [
  // Authentication endpoints
  http.post('/api/auth/login', async ({ request }) => {
    const credentials = (await request.json()) as {
      email: string;
      password: string;
    };

    if (
      credentials.email === 'admin@test.com' &&
      credentials.password === 'password123'
    ) {
      return HttpResponse.json({
        data: {
          token: 'mock-jwt-token',
          refreshToken: 'mock-refresh-token',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          user: UserFactory.build({ email: credentials.email, role: 'admin' }),
        },
      });
    }

    return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }),

  http.post('/api/auth/logout', () => {
    return HttpResponse.json({ data: { success: true } });
  }),

  http.post('/api/auth/refresh', async ({ request }) => {
    const { refreshToken } = (await request.json()) as { refreshToken: string };

    if (refreshToken === 'mock-refresh-token') {
      return HttpResponse.json({
        data: {
          token: 'new-mock-jwt-token',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        },
      });
    }

    return HttpResponse.json(
      { error: 'Invalid refresh token' },
      { status: 401 }
    );
  }),

  // User endpoints
  http.get('/api/users', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page')) || 1;
    const limit = Number(url.searchParams.get('limit')) || 10;
    const search = url.searchParams.get('search');

    let users = UserFactory.buildList(limit);

    if (search) {
      users = users.filter(
        user =>
          user.firstName.toLowerCase().includes(search.toLowerCase()) ||
          user.lastName.toLowerCase().includes(search.toLowerCase()) ||
          user.email.toLowerCase().includes(search.toLowerCase())
      );
    }

    return HttpResponse.json({
      data: users,
      meta: {
        pagination: {
          page,
          limit,
          total: 100,
          totalPages: Math.ceil(100 / limit),
        },
        timestamp: new Date().toISOString(),
      },
    });
  }),

  http.post('/api/users', async ({ request }) => {
    const userData = await request.json();
    const newUser = UserFactory.build(userData as any);

    return HttpResponse.json(
      {
        data: newUser,
        meta: { timestamp: new Date().toISOString() },
      },
      { status: 201 }
    );
  }),

  http.get('/api/users/:id', ({ params }) => {
    const user = UserFactory.build({ id: params.id as string });
    return HttpResponse.json({
      data: user,
      meta: { timestamp: new Date().toISOString() },
    });
  }),

  http.put('/api/users/:id', async ({ params, request }) => {
    const updates = await request.json();
    const user = UserFactory.build({
      id: params.id as string,
      ...updates,
    });

    return HttpResponse.json({
      data: user,
      meta: { timestamp: new Date().toISOString() },
    });
  }),

  http.delete('/api/users/:id', () => {
    return HttpResponse.json(null, { status: 204 });
  }),

  // Dashboard endpoints
  http.get('/api/dashboard', () => {
    return HttpResponse.json({
      data: {
        stats: {
          totalUsers: 1250,
          activeUsers: 890,
          newUsersThisMonth: 45,
          totalRevenue: 125000,
        },
        recentActivity: [
          {
            id: '1',
            type: 'user_registered',
            message: 'New user John Doe registered',
            timestamp: new Date().toISOString(),
          },
          {
            id: '2',
            type: 'user_updated',
            message: 'User Jane Smith updated profile',
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          },
        ],
      },
      meta: { timestamp: new Date().toISOString() },
    });
  }),

  // Analytics endpoints
  http.get('/api/analytics/dashboard', () => {
    return HttpResponse.json({
      data: {
        pageViews: 15420,
        uniqueVisitors: 3240,
        bounceRate: 0.35,
        averageSessionDuration: 185,
      },
      meta: { timestamp: new Date().toISOString() },
    });
  }),

  // Reports endpoints
  http.get('/api/reports/summary', () => {
    return HttpResponse.json({
      data: {
        totalReports: 45,
        completedReports: 38,
        pendingReports: 7,
        reports: [
          {
            id: '1',
            name: 'Monthly User Report',
            status: 'completed',
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'Revenue Analysis',
            status: 'pending',
            createdAt: new Date().toISOString(),
          },
        ],
      },
      meta: { timestamp: new Date().toISOString() },
    });
  }),

  // Error scenarios for testing
  http.get('/api/users/error', () => {
    return HttpResponse.json(
      {
        errors: [
          {
            code: 'INTERNAL_ERROR',
            message: 'Internal server error',
          },
        ],
      },
      { status: 500 }
    );
  }),

  http.get('/api/users/timeout', () => {
    // Simulate timeout by not responding
    return new Promise(() => {});
  }),
];
