import React, {useEffect, useState} from 'react';
import type {FC, ReactNode} from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import type {Theme} from '@mui/material/styles/createTheme';
import {styled} from '@mui/material/styles';

import type {NavColor} from 'src/types/settings';
import type {Section} from '../config';
import {MobileNav} from '../mobile-nav';
import {SideNav} from './side-nav';
import {TopNavBreadcrumbs} from './top-nav-breadcrumbs';
import {useMobileNav} from './use-mobile-nav';
import {useUI} from 'src/lib/hooks/use-ui';
import {usePathname} from 'src/lib/hooks/use-pathname';
import {paths as pathSchema} from 'src/paths';
import {Stack} from '@mui/system';
import {Button, Typography} from '@mui/material';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faBellOn} from '@fortawesome/pro-light-svg-icons';
import useEnableNotification from 'src/lib/hooks/use-enable-notification';

const SIDE_NAV_WIDTH = 280;

type VerticalLayoutRootProps = {
    open: boolean;
    isAipage?: boolean;
};

const VerticalLayoutRoot = styled('div')<VerticalLayoutRootProps>(({theme, open, isAipage}) => ({
    display: 'flex',
    flex: '1 1 auto',
    maxWidth: '100%',
    transition: 'padding-left 195ms cubic-bezier(0.4, 0, 0.6, 1) 0ms',
    // [theme.breakpoints.up('lg')]: {
    //   paddingLeft: open ? SIDE_NAV_WIDTH : 64,
    // },
    [theme.breakpoints.up('lg')]: {
        paddingLeft: isAipage ? 0 : open ? SIDE_NAV_WIDTH : 64, // Dynamically adjust padding
    },
}));

const VerticalLayoutContainer = styled('div')({
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    width: '100%',
});

interface VerticalLayoutProps {
    children?: ReactNode;
    navColor?: NavColor;
    sections?: Section[];
    userSystemAdmin?: boolean;
}

export const VerticalLayout: FC<VerticalLayoutProps> = (props) => {
    const {children, sections, navColor, userSystemAdmin} = props;
    const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
    const mobileNav = useMobileNav();
    const [open, setOpen] = React.useState(true);
    const [hovered, setHovered] = React.useState<boolean>(false);
    const {openDrawer, toggleDrawer, enableNotification, toggleNotification} = useUI();
    const paths = usePathname();
    const isAipage = paths === pathSchema.dashboard.aiPage.index;

    useEffect(() => {
        localStorage.setItem('enableNotification', enableNotification ? 'true' : 'false');
    }, [enableNotification]);

    const handleDrawerToggle = () => {
        setHovered(false);
        setOpen(!open);
    };

    const handleHoverToggle = () => {
        if (openDrawer) {
            return;
        } else {
            setTimeout(() => {
                //setHovered(!hovered);
            }, 0);
        }
    };

    const onMouseEnter = () => {
        if (!openDrawer)
            return setTimeout(() => {
                setHovered(true);
            }, 0);
    };

    const onMouseLeave = () => {
        //return setHovered(false);
        return setTimeout(() => {
            setHovered(false);
        }, 500);
    };

    return (
        <>
            {enableNotification && (
                <Stack
                    justifyContent="center"
                    alignItems="center"
                    direction="row"
                    gap={2}
                    sx={{
                        height: '60px',
                        width: '100%',
                        backgroundColor: 'primary.main',
                        position: 'sticky',
                        top: 0,
                        zIndex: 1200,
                        transition: 'top 1s ease',
                    }}
                >
                    <Typography
                        variant="body1"
                        color="white"
                    >
                        Enable browser notification for updates, tasks and notifications
                    </Typography>
                    <Stack
                        justifyContent="center"
                        alignItems="center"
                        direction="row"
                        gap={1}
                    >
                        <Button
                            variant="contained"
                            size="small"
                            sx={{
                                color: 'primary.main',
                                backgroundColor: 'white',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    backgroundColor: 'primary.dark',
                                    color: 'white',
                                    border: '1px solid',
                                    borderColor: 'white',
                                },
                            }}
                            startIcon={<FontAwesomeIcon icon={faBellOn}/>}
                            onClick={() => {
                                toggleNotification(false);
                            }}
                        >
                            Enable
                        </Button>
                        <Button
                            variant="contained"
                            size="small"
                            sx={{
                                color: 'primary.main',
                                backgroundColor: 'white',
                                '&:hover': {
                                    backgroundColor: 'primary.dark',
                                    color: 'white',
                                    border: '1px solid',
                                    borderColor: 'white',
                                },
                            }}
                            onClick={() => {
                                toggleNotification(false);
                            }}
                        >
                            Maybe later
                        </Button>
                    </Stack>
                </Stack>
            )}
            <TopNavBreadcrumbs
                onMobileNavOpen={mobileNav.handleOpen}
                open={openDrawer}
                // enableNotification={enableNotification}
            />
            {lgUp && !isAipage && (
                <SideNav
                    userSystemAdmin={userSystemAdmin}
                    open={openDrawer}
                    hovered={hovered}
                    handleDrawerToggle={handleDrawerToggle}
                    handleHoverToggle={handleHoverToggle}
                    onMouseEnter={onMouseEnter}
                    onMouseLeave={onMouseLeave}
                    color={navColor}
                    sections={sections}
                />
            )}
            {!lgUp && (
                <MobileNav
                    color={navColor}
                    onClose={mobileNav.handleClose}
                    open={mobileNav.open}
                    sections={sections}
                />
            )}
            <VerticalLayoutRoot
                open={openDrawer}
                isAipage={isAipage}
            >
                <VerticalLayoutContainer>{children}</VerticalLayoutContainer>
            </VerticalLayoutRoot>
        </>
    );
};
