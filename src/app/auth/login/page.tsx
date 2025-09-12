import { ModernLayout } from '@/layouts/auth/modern-layout';
import { LoginFormExact } from '@/components/forms/login-form-exact';

export default function LoginPage() {
  return (
    <ModernLayout>
      <LoginFormExact />
    </ModernLayout>
  );
}

export const metadata = {
  title: 'Login - Augment UI',
  description: 'Sign in to your Augment UI account',
};
