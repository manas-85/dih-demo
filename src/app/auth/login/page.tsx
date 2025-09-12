import { ModernLayout } from '@/layouts/auth/modern-layout';
import { LoginForm } from '@/components/forms/login-form';

export default function LoginPage() {
  return (
    <ModernLayout>
      <LoginForm />
    </ModernLayout>
  );
}

export const metadata = {
  title: 'Login - Augment UI',
  description: 'Sign in to your Augment UI account',
};
