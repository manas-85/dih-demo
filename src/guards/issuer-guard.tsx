import type { FC, ReactNode } from 'react';

import { Error } from 'src/components/error';
import { useAuth } from 'src/lib/stores/auth-store';
import { Issuer } from 'src/lib/utils/auth';

interface IssuerGuardProps {
  children: ReactNode;
  issuer: Issuer;
}

// This guard protects an auth page from being loaded when using a different issuer.
// For example, if we are using Auth0, and we try to load `/auth/firebase/login` path, this
// will render an error.
export const IssuerGuard: FC<IssuerGuardProps> = (props) => {
  const { children, issuer: expectedIssuer } = props;
  const { user } = useAuth();
  const issuer = Issuer.JWT; // Default to JWT since we're using the new auth store

  if (expectedIssuer !== issuer) {
    return (
      <Error
        statusCode={400}
        title={`Issuer mismatch, currently using ${issuer}`}
      />
    );
  }

  return <>{children}</>;
};
