import { Box } from '@mui/material';
import { LoginForm } from '@/components/forms/login-form';

export default function LoginPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        p: 2,
      }}
    >
      <LoginForm />
    </Box>
  );
}

export const metadata = {
  title: 'Login - Augment UI',
  description: 'Sign in to your Augment UI account',
};