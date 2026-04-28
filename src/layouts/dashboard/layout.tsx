import {useEffect, useMemo, type FC, type ReactNode} from 'react';

import {withAuthGuard} from 'src/lib/hooks/with-auth-guard';
import {useSettings} from 'src/lib/hooks/use-settings';

import {useSectionsAdmin} from './config-admin';
import {useSectionsManager} from './config-manager';
import {useSections} from './config';
import {HorizontalLayout} from './horizontal-layout';
import {VerticalLayout} from './vertical-layout';
import {useUI} from 'src/lib/hooks/use-ui';
import {Roles} from 'src/providers/auth/jwt/auth-context';
import {useAuth} from 'src/lib/hooks/use-auth';
import {useAuthStore} from "@/stores/auth-store";
import {OrchestratorFab} from 'src/components/orchestrator-fab/orchestrator-fab';


interface LayoutProps {
    children?: ReactNode;
}

export const Layout: FC<LayoutProps> = withAuthGuard((props) => {
    const settings = useSettings();
    const sections = useSections();
    const sectionsAdmin = useSectionsAdmin();
    const sectionsManager = useSectionsManager();
    const {changeMenu, toggleMenu} = useUI();

    const {role} = useAuth();
    const isManager = useMemo(() => role === Roles.MANAGER, [role]);

    const authStore = useAuthStore.getState();
    if (!authStore.isAuthenticated) {
        console.log('🚪 User not authenticated, skipping token refresh service start');
        return;
    }
    
    const userRole = authStore.user.role;
    
    const userSystemAdmin = authStore.user.isSystemAdmin;


    if (settings.layout === 'horizontal') {
        return (
            <>
                <HorizontalLayout
                    sections={sections}
                    navColor={settings.navColor}
                    {...props}
                />
                <OrchestratorFab />
            </>
        );
    }

    return (
        <>
            <VerticalLayout
                userSystemAdmin={userSystemAdmin}
                sections={(changeMenu) ? sectionsAdmin : isManager ? sectionsManager : sections}
                navColor={settings.navColor}
                {...props}
            />
            <OrchestratorFab />
        </>
    );
});
