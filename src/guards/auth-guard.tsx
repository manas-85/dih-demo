import type {FC, ReactNode} from 'react';
import {useEffect, useState} from 'react';

import {useAuth, useAuthStore} from 'src/lib/stores/auth-store';
import {useRouter} from 'src/lib/hooks/use-router';
import {paths} from 'src/paths';
import {Issuer} from 'src/lib/utils/auth';

const loginPaths: Record<Issuer, string> = {
    [Issuer.JWT]: paths.auth.login,
};

interface AuthGuardProps {
    children: ReactNode;
}

export const AuthGuard: FC<AuthGuardProps> = (props) => {
    const {children} = props;
    const router = useRouter();
    const {isAuthenticated, isInitializing} = useAuth();
    const [hasHydrated, setHasHydrated] = useState(useAuthStore.persist.hasHydrated());
    const [checked, setChecked] = useState<boolean>(false);

    useEffect(() => {
        if (hasHydrated) return;
        const unsub = useAuthStore.persist.onFinishHydration(() => {
            setHasHydrated(true);
        });
        return unsub;
    }, [hasHydrated]);

    useEffect(() => {
        if (!hasHydrated || isInitializing) return;

        if (!isAuthenticated) {
            const searchParams = new URLSearchParams({returnTo: window.location.pathname}).toString();
            const href = paths.auth.login + `?${searchParams}`;
            router.replace(href);
        } else {
            setChecked(true);
        }
    }, [hasHydrated, isInitializing, isAuthenticated, router]);

    if (!checked) {
        return null;
    }

    return <>{children}</>;
};
