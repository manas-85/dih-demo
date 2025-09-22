export const paths = {
  index: '/',
  auth: {
    jwt: {
      login: '/auth/login',
      register: '/auth/register',
      forgotPassword: '/auth/forgot-password',
      resetPassword: '/auth/reset-password',
    },
  },
  dashboard: {
    index: '/dashboard',
  },
  notAuthorized: '/errors/401',
  notFound: '/errors/404',
  serverError: '/errors/500',
};
