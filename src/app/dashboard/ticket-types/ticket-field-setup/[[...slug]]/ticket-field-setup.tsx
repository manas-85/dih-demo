'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from '@/providers/ui';
import { useMounted } from '@/hooks/use-mounted';
import { useUI } from '@/hooks/use-ui';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import { EntityAdditionalFields } from './tickets-tabs/additionalFields';
import { usePageView } from '@/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import { RouterLink } from '@/components/router-link';
import { paths } from '@/paths';
import type { ChangeEvent } from 'react';
import { WorkFlowTabs } from './tickets-tabs/workflowTabs';
import { Conditions } from './tickets-tabs/Conditions';
import { TemplateFieldsMulti } from './tickets-tabs/templateFieldsMulti';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { formConfigurationsApi } from '@/app/api/ticket-types/forms';
import { FormConfiguration } from '@/types/ticket-type-form-configurations';
import { TicketFormJiraStyle } from './tickets-tabs/TicketFormJIRAStyle';
import { TicketRulesTabs } from './tickets-tabs/TicketRulesTabs';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { faTimesCircle } from '@fortawesome/pro-light-svg-icons';

/**
 * Module: TicketFieldSetup
 * Page-level orchestrator for configuring a single ticket type. Owns the tab
 * state for Field Bank / Forms / Workflow / Permissions / Notifications /
 * Review & Publish, keeps the active tab in sync with the `tab` URL query
 * parameter (so reloads and shared links land on the right panel), and guards
 * against leaving the Permissions tab with unsaved edits.
 */

const tabs = [
  { label: 'Field Bank', value: 'field-bank' },
  { label: 'Forms', value: 'forms' },
  { label: 'Conditions', value: 'conditions' },
  { label: 'Workflow', value: 'workflow' },
  { label: 'Permissions', value: 'rules' },
  { label: 'Notifications', value: 'notifications' },
  /* { label: 'Review & Publish', value: 'review-publish' }, */
];

/** Props for the ticket-type field setup page, passed down from the route segment. */
interface TicketFieldSetupProps {
  ticketTypeId: string;
  ticketTypeName: string;
}

/**
 * Client component rendering the ticket-type setup workspace. Tabs drive which
 * configuration panel is shown; each panel is keyed by tab value so React fully
 * remounts it on switch (preventing per-panel draft state from leaking across
 * tabs). The Permissions tab reports its dirty state upward so a shared dialog
 * can prompt before any in-app navigation discards changes.
 */
const TicketFieldSetup = ({ ticketTypeId, ticketTypeName }: TicketFieldSetupProps) => {
  // ── State & Refs ──────────────────────────────────────────
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isMounted = useMounted();
  const [currentTab, setCurrentTab] = useState<string>('field-bank');
  const [formConfigurations, setFormConfigurations] = useState<FormConfiguration[]>([]);
  const [isLoadingFormConfigurations, setIsLoadingFormConfigurations] = useState<boolean>(false);
  const [formConfigurationsError, setFormConfigurationsError] = useState<string | null>(null);
  const [isRulesDirty, setIsRulesDirty] = useState(false);
  const [isUnsavedDialogOpen, setIsUnsavedDialogOpen] = useState(false);
  // Deferred action to run after the user confirms "Leave" on the unsaved-changes dialog.
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);
  // Mirror of `isRulesDirty` for the document-level click listener, which is
  // bound once and would otherwise close over a stale value. The ref lets that
  // listener read the current dirty flag without re-subscribing on every change.
  const isRulesDirtyRef = useRef(false);
  usePageView();

  // ── URL ↔ Tab Sync ────────────────────────────────────────
  // Sync the active tab from the `tab` query param. Runs on initial mount and
  // whenever `searchParams` changes (browser back/forward, shared links, or our
  // own `router.replace` in `switchToTab` — self-triggered runs are no-ops).
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabs.some(tab => tab.value === tabFromUrl)) {
      setCurrentTab(tabFromUrl);
    }
  }, [searchParams]);

  // ── Form Configurations ───────────────────────────────────
  /**
   * Loads the ticket type's form configurations used by the Forms tab.
   * Also passed down as `onSaveSuccess` to `TemplateFieldsMulti` so the child
   * can trigger a refresh after a save without owning the fetch itself.
   * `isMounted()` guards prevent setting state after the component unmounts
   * mid-request (e.g., user switches tabs before the response arrives).
   */
  const fetchFormConfigurations = useCallback(async () => {
    if (!ticketTypeId) return;
    setIsLoadingFormConfigurations(true);
    setFormConfigurationsError(null);

    try {
      const configurations = await formConfigurationsApi.getFormConfigurations(ticketTypeId);
      if (isMounted()) setFormConfigurations(configurations);
    } catch (error) {
      if (isMounted()) {
        setFormConfigurationsError(error instanceof Error ? error.message : 'Failed to fetch form configurations');
      }
    } finally {
      if (isMounted()) setIsLoadingFormConfigurations(false);
    }
  }, [ticketTypeId, isMounted]);

  // Fetch form configurations when forms tab is active
  useEffect(() => {
    if (currentTab === 'forms') {
      fetchFormConfigurations();
    }
  }, [currentTab, fetchFormConfigurations]);

  // ── Tab Navigation Handlers ───────────────────────────────
  // Keep state and ref in lockstep: state drives React re-renders, the ref is
  // read from the capture-phase click listener below.
  const handleRulesDirtyChange = useCallback((dirty: boolean) => {
    setIsRulesDirty(dirty);
    isRulesDirtyRef.current = dirty;
  }, []);

  const switchToTab = useCallback(
    (value: string) => {
      setCurrentTab(value);
      const params = new URLSearchParams(searchParams.toString());
      params.set('tab', value);
      // `replace` instead of `push` avoids adding a history entry per tab click;
      // `scroll: false` preserves the user's scroll position within the panel.
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const handleTabsChange = useCallback(
    (event: ChangeEvent<any>, value: string): void => {
      // Leaving Permissions with pending edits — defer the actual tab switch
      // until the user confirms via the unsaved-changes dialog.
      if (currentTab === 'rules' && isRulesDirty) {
        setPendingAction(() => () => switchToTab(value));
        setIsUnsavedDialogOpen(true);
        return;
      }
      switchToTab(value);
    },
    [currentTab, isRulesDirty, switchToTab]
  );

  // ── Unsaved Changes Guard ─────────────────────────────────
  // Intercept left-nav / browser back-forward navigation when rules are dirty
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (!isRulesDirtyRef.current) return;

      // Check if the click is on an anchor tag (or inside one) that navigates away
      const anchor = (e.target as HTMLElement).closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;

      // Only intercept internal navigation links (not current page tab links)
      const currentPath = window.location.pathname;
      try {
        const targetUrl = new URL(href, window.location.origin);
        if (targetUrl.pathname === currentPath) return; // same page, different query — handled by handleTabsChange
      } catch {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      setPendingAction(() => () => router.push(href));
      setIsUnsavedDialogOpen(true);
    };

    // Capture phase (`true`) ensures this runs before Next.js' Link click
    // handler, so we can preventDefault and show the confirm dialog instead of
    // the framework navigating away.
    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [router]);

  // ── Breadcrumb / Nav Info ─────────────────────────────────
  // Register the page breadcrumb in the shared header via the UI provider.
  // Re-runs when the ticket type name changes so the breadcrumb stays fresh.
  const { setComponent } = useUI<UiContextType>();
  useEffect(() => {
    if (!isMounted()) return;
    setComponent(
      <NavInfo
        title={
          <Stack direction='row' gap={1}>
            <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
              <Link color='text.primary' component={RouterLink} href={paths.dashboard.configuration.ticket.index} variant='h2'>
                Ticket Types
              </Link>
              <Link
                color='text.primary'
                variant='h2'
                sx={{
                  textDecoration: 'none !important',
                  fontWeight: 'bold',
                  textTransform: 'none',
                }}
              >
                {ticketTypeName}
              </Link>
            </Breadcrumbs>
          </Stack>
        }
        showProjectInfo={false}
      />
    );
  }, [isMounted, setComponent, ticketTypeName]);

  // ── Render ────────────────────────────────────────────────
  return (
    <Stack spacing={3} marginLeft={2} marginRight={2}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: 'divider',
        }}
      >
        <Tabs
          indicatorColor='primary'
          onChange={handleTabsChange}
          scrollButtons='auto'
          textColor='primary'
          value={currentTab}
          variant='scrollable'
          sx={{
            minHeight: '36px',
          }}
        >
          {tabs.map(tab => (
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

      <Stack sx={{ marginTop: '0 !important' }}>
        {(() => {
          // Each case uses a distinct `key` so React fully remounts the panel
          // on tab switch. This discards any in-memory draft state from the
          // previous tab — intentional, since panels manage their own local
          // form state independently.
          switch (currentTab) {
            case 'field-bank': // Field Bank
              return <TicketFormJiraStyle key='field-bank' ticketTypeId={ticketTypeId} />;
            case 'forms':
              return (
                // Forms
                <TemplateFieldsMulti
                  key='forms'
                  formConfigurations={formConfigurations}
                  isLoading={isLoadingFormConfigurations}
                  error={formConfigurationsError}
                  ticketTypeId={ticketTypeId}
                  onSaveSuccess={fetchFormConfigurations}
                />
              );
            case 'conditions': // Conditions
              return <Conditions key='workflow' ticketTypeId={ticketTypeId} />;
            case 'workflow': // Workflow
              return <WorkFlowTabs key='workflow' ticketTypeId={ticketTypeId} />;
            case 'rules': // Rules
              return <TicketRulesTabs key='rules' ticketTypeId={ticketTypeId} onDirtyChange={handleRulesDirtyChange} />;
            default:
              return <TicketFormJiraStyle key='field-bank' ticketTypeId={ticketTypeId} />;
          }
        })()}
      </Stack>

      <CustomDialog
        isOpen={isUnsavedDialogOpen}
        onClose={() => {
          setIsUnsavedDialogOpen(false);
          setPendingAction(null);
        }}
        icon={faTimesCircle}
        iconBackgroundColor='warning.main'
        title='Unsaved Changes'
        content='You have unsaved changes. Are you sure you want to leave? Your changes will be lost.'
        button1Text='Cancel'
        button2Text='Leave'
        Button1={() => {
          setIsUnsavedDialogOpen(false);
          setPendingAction(null);
        }}
        Button2={() => {
          setIsUnsavedDialogOpen(false);
          setIsRulesDirty(false);
          isRulesDirtyRef.current = false;
          if (pendingAction) pendingAction();
          setPendingAction(null);
        }}
      />
    </Stack>
  );
};

export default TicketFieldSetup;
