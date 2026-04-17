import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelope,
  faFileChartColumn,
  faHouse,
  faLocationDot,
  faTowerObservation,
  faBallotCheck,
  faBoxesStacked,
  faChartLine,
  faNetworkWired,
  faRadar,
  faShieldCheck,
  faBrain,
  faGlobe,
  faMessageBot,
  faChartMixed,
} from '@fortawesome/pro-light-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { tokens } from 'src/locales/tokens';
import { paths } from 'src/paths';
import { useAuthStore } from 'src/lib/stores/auth-store';

export interface Item {
  disabled?: boolean;
  external?: boolean;
  icon?: ReactNode;
  items?: Item[];
  label?: ReactNode;
  path?: string;
  title: string;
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
  const uiMode = user?.uiMode;



  return useMemo(() => {
    const items: Item[] = [];

    // Case-insensitive check for uiMode
    const showBaseFeatures = uiMode?.toLowerCase() === 'all' || uiMode === 'standard' || !uiMode;
    const showAIFeatures = uiMode?.toLowerCase() === 'all' || uiMode?.toLowerCase() === 'ai';
    if (showBaseFeatures) {
      items.push(
        {
          title: 'Dashboard',
          path: paths.dashboard.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faHouse} />
            </SvgIcon>
          ),
        },
        {
          title: 'Projects',
          path: paths.dashboard.myprojects.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faTowerObservation} />
            </SvgIcon>
          ),
        },
        {
          title: 'Locations',
          path: paths.dashboard.locations.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faLocationDot} />
            </SvgIcon>
          ),
        },
        {
          title: 'Tickets',
          path: paths.dashboard.tickets.dashboard,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faBallotCheck} />
            </SvgIcon>
          ),
        },
        {
          title: 'Assets',
          path: paths.dashboard.assets.assetManagement.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faBoxesStacked} />
            </SvgIcon>
          ),
        },
        // {
        //   title: 'Orchestrator',
        //   path: paths.dashboard.orchestrator,
        //   icon: (
        //     <SvgIcon fontSize="small" viewBox="0 0 576 512">
        //       <FontAwesomeIcon icon={faConnectdevelop as IconProp} />
        //     </SvgIcon>
        //   ),
        // },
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

      );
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
  }, [t, uiMode, user?.email]);
};
