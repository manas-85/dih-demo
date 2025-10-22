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
} from '@fortawesome/pro-light-svg-icons';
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

export const useSectionsManager = () => {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const uiMode = user?.uiMode;

  console.log('uiMode in config-manager:', uiMode);

  return useMemo(() => {
    const items: Item[] = [];

    // Case-insensitive check for uiMode
    const showBaseFeatures = uiMode?.toLowerCase() === 'all' || uiMode === 'standard' || !uiMode;
    const showAIFeatures = uiMode?.toLowerCase() === 'all' || uiMode === 'AI';

    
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
        path: paths.dashboard.assets.dashboard,
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faBoxesStacked} />
          </SvgIcon>
        ),
      },
      {
        title: 'Messages',
        path: paths.dashboard.mail,
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faEnvelope} />
          </SvgIcon>
        ),
      },
        {
          title: 'Events',
          path: paths.dashboard.eventLogs.summary.index,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faFileChartColumn} />
            </SvgIcon>
          ),
        }
      );
    }

    // Add AI features only if uiMode is 'all' or 'AI'
    if (showAIFeatures) {
      items.push(
        {
          title: 'Augment Insight',
          path: paths.dashboard.augmentInsight,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faChartLine} />
            </SvgIcon>
          ),
        },
        {
          title: 'Augment Hub',
          path: paths.dashboard.augmentHub,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faNetworkWired} />
            </SvgIcon>
          ),
        },
        {
          title: 'Assets Detection',
          path: paths.dashboard.assetsDetection,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faRadar} />
            </SvgIcon>
          ),
        },
        {
          title: 'Safety Detection',
          path: paths.dashboard.safetyDetection,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faShieldCheck} />
            </SvgIcon>
          ),
        }
      );
    }

    return [{ items }];
  }, [t, uiMode]);
};
