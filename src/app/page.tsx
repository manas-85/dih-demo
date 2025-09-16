import Login from './auth/jwt/login/page';
import Layout from './auth/jwt/layout';

export default function Home() {
  return (
    <Layout>
      <Login />
    </Layout>
  );
}
