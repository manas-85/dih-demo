'use client';

import React, {useCallback, useEffect, useState} from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import {UiContextType} from '@/providers/ui';
import {useMounted} from 'src/lib/hooks/use-mounted';
import {useUI} from 'src/lib/hooks/use-ui';
import {Box, Stack, Tab, Tabs, Breadcrumbs, Link, Button} from '@mui/material';
import {FormJiraStyle} from './location-tabs/FormJiraStyle';
import {usePageView} from 'src/lib/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import {RouterLink} from 'src/components/router-link';
import {paths} from 'src/paths';
import type {ChangeEvent} from 'react';

const tabs = [
    {label: 'Permissions', value: 'permissions'},
    {label: 'Categories', value: 'system'},
    {label: 'Notifications', value: 'notifications'},
];

const Page = () => {
    const [currentTab, setCurrentTab] = useState<string>('system');
    usePageView();

    const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
        setCurrentTab(value);
    }, []);

    const isMounted = useMounted();
    const {setComponent} = useUI<UiContextType>();
    useEffect(() => {
        if (isMounted()) {
            setComponent(
                <NavInfo
                    title={
                        <>
                            <Stack
                                direction="row"
                                gap={1}
                            >
                                <Breadcrumbs
                                    maxItems={2}
                                    separator={<NavigateNextIcon fontSize="small"/>}
                                >
                                    <Link
                                        color="text.primary"
                                        component={RouterLink}
                                        href={paths.dashboard.templates.location.index}
                                        variant="h2"
                                    >
                                        Location Types
                                    </Link>
                                    <Link
                                        color="text.primary"
                                        variant="h2"
                                        sx={{
                                            textDecoration: 'none !important',
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        Cell Site Configuration
                                    </Link>
                                </Breadcrumbs>
                            </Stack>
                        </>
                    }
                    showProjectInfo={false}
                />
            );
        }
    }, [isMounted, setComponent]);
    return (
        <Stack spacing={3}>
            <Box
                sx={(theme) => ({
                    borderBottom: '1px solid',
                    borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
                })}
            >
                <Tabs
                    indicatorColor="primary"
                    onChange={handleTabsChange}
                    scrollButtons="auto"
                    textColor="primary"
                    value={currentTab}
                    variant="scrollable"
                    sx={{
                        minHeight: '36px',
                    }}
                >
                    {tabs.map((tab) => (
                        <Tab
                            key={tab.value}
                            label={tab.label}
                            value={tab.value}
                            sx={{
                                minHeight: '36px',
                                paddingTop: 0,
                                paddingBottom: 1,
                            }}
                        />
                    ))}
                </Tabs>
            </Box>

            <Stack sx={{marginTop: '0 !important'}}>
                {currentTab === 'permissions' && 'Permissions'}
                {currentTab === 'system' && <FormJiraStyle/>}
                {currentTab === 'notifications' && 'Notifications'}
            </Stack>
        </Stack>
    );
};

export default Page;