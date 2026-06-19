import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHouse,
  faLocationDot,
  faTowerObservation,
  faBallotCheck,
  faBoxesStacked,
  faMessageBot,
  faChartMixed,
  faSlidersSimple,
  faShareNodes,
  faFolder,
} from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { WORKSPACES } from '@/types/user';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

export interface Item {
  disabled?: boolean;
  external?: boolean;
  icon?: ReactNode;
  items?: Item[];
  label?: ReactNode;
  path?: string;
  title: string;
  workspaceId?: number;
}

export interface SectionManager {
  items: Item[];
  subheader?: string;
}

/** Emails that can see the Analyzer nav item (compared case-insensitively). */
const ANALYZER_ALLOWED_EMAILS = new Set([
  'farman.hasnain@getfieldforce.com',
  'jahanzaib.abdullah@getfieldforce.com',
]);

export const useSectionsManager = () => {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const workspaces = useAuthStore((state) => state.workspaces);
  const uiMode = user?.uiMode;
  const isSystemAdmin = user?.isSystemAdmin === true;

  // Helper to check if user has access to a workspace
  const hasWorkspaceAccess = (workspaceId: number) => {
    if (isSystemAdmin) return true;
    return workspaces.includes(workspaceId);
  };

  return useMemo(() => {
    const items: Item[] = [];

    // Case-insensitive check for uiMode
    const showBaseFeatures = uiMode?.toLowerCase() === 'all' || uiMode === 'standard' || !uiMode;
    const showAIFeatures = uiMode?.toLowerCase() === 'all' || uiMode?.toLowerCase() === 'ai';
    if (showBaseFeatures) {
      // Dashboard is always visible
      items.push({
        title: 'Dashboard',
        path: paths.dashboard.index,
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faHouse} />
          </SvgIcon>
        ),
      });

      items.push({
        title: 'Triage',
        path: paths.dashboard.triage,
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faSlidersSimple} />
          </SvgIcon>
        ),
      });

      items.push({
        title: 'Atlas',
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faShareNodes} />
          </SvgIcon>
        ),
        items: [
          { title: 'Dashboard', path: paths.dashboard.atlas },
          { title: 'Contacts', path: paths.dashboard.atlasContacts },
          { title: 'Unassigned', path: paths.dashboard.atlasUnassigned },
          { title: 'Review queue', path: paths.dashboard.atlasReviewQueue },
          { title: 'Merge candidates', path: paths.dashboard.atlasMergeCandidates },
          { title: 'Project proposals', path: paths.dashboard.atlasProjectProposals },
          { title: 'Categories', path: paths.dashboard.atlasCategories },
        ],
      });

      items.push({
        title: 'Hub',
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faFolder} />
          </SvgIcon>
        ),
        items: [
          { title: 'Dashboard', path: paths.dashboard.hub },
          { title: 'Triage', path: paths.dashboard.hubTriage },
          { title: 'Merge', path: paths.dashboard.hubMerge },
          { title: 'Lifecycle', path: paths.dashboard.hubLifecycle },
          { title: 'Deals', path: paths.dashboard.hubDeals },
          { title: 'Entities', path: paths.dashboard.hubEntities },
          { title: 'Suppliers', path: paths.dashboard.hubSuppliers },
          { title: 'Investors', path: paths.dashboard.hubInvestors },
          { title: 'Functions', path: paths.dashboard.hubFunctions },
        ],
      });

      // Projects - requires workspace 1
      if (hasWorkspaceAccess(WORKSPACES.PROJECTS)) {
        items.push({
          title: 'Projects',
          path: paths.dashboard.myprojects.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faTowerObservation} />
            </SvgIcon>
          ),
          workspaceId: WORKSPACES.PROJECTS,
        });
      }

      // Locations - requires workspace 3
      if (hasWorkspaceAccess(WORKSPACES.LOCATIONS)) {
        items.push({
          title: 'Locations',
          path: paths.dashboard.locations.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faLocationDot} />
            </SvgIcon>
          ),
          workspaceId: WORKSPACES.LOCATIONS,
        });
      }

      // Tickets - requires workspace 2
      if (hasWorkspaceAccess(WORKSPACES.TICKETS)) {
        items.push({
          title: 'Tickets',
          path: paths.dashboard.tickets.dashboard,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faBallotCheck} />
            </SvgIcon>
          ),
          workspaceId: WORKSPACES.TICKETS,
        });
      }

      // Assets - requires workspace 4
      if (hasWorkspaceAccess(WORKSPACES.ASSETS)) {
        items.push({
          title: 'Assets',
          path: paths.dashboard.assets.assetManagement.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faBoxesStacked} />
            </SvgIcon>
          ),
          workspaceId: WORKSPACES.ASSETS,
        });
      }
      items.push(
        {
          title: 'Orchestrator',
          path: paths.dashboard.orchestrator,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faConnectdevelop as IconProp} />
            </SvgIcon>
          ),
        });
      // {
      //   title: 'Messages',
      //   path: paths.dashboard.mail, // Route not implemented
      //   icon: (
      //     <SvgIcon fontSize="small">
      //       <FontAwesomeIcon icon={faEnvelope} />
      //     </SvgIcon>
      //   ),
      // },
      // {
      //   title: 'Events',
      //   path: paths.dashboard.eventLogs.summary.index, // Route not implemented
      //   icon: (
      //     <SvgIcon fontSize="small">
      //       <FontAwesomeIcon icon={faFileChartColumn} />
      //     </SvgIcon>
      //   ),
      // },
    }



    const showAnalyzer = user?.email != null && ANALYZER_ALLOWED_EMAILS.has(user.email.toLowerCase());
    if (showAnalyzer) {
      items.push({
        title: 'Analyzer',
        path: paths.dashboard.analyzer.index,
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faChartMixed} />
          </SvgIcon>
        ),
      });
    }

    // Add AI features only if uiMode is 'all' or 'AI'
    if (showAIFeatures) {
      items.push(
        {
          title: 'AI Suite',
          path: paths.dashboard.augmentAi.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faMessageBot} />
            </SvgIcon>
          ),
        },
        // {
        //   title: 'AI Agents',
        //   path: paths.dashboard.aiAugment,
        //   icon: (
        //     <SvgIcon fontSize='small'>
        //       <FontAwesomeIcon icon={faBrain} />
        //     </SvgIcon>
        //   ),
        // }


        // {
        //   title: 'AI Platform',
        //   path: paths.dashboard.aiPlatform,
        //   icon: (
        //     <SvgIcon fontSize="small">
        //       <FontAwesomeIcon icon={faGlobe} />
        //     </SvgIcon>
        //   ),
        // }
      );
    }

    return [{ items }];
  }, [t, uiMode, user?.email, workspaces, isSystemAdmin]);
};
