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
  faChartMixed,
  faSlidersSimple,
  faShareNodes,
  faFolder,
} from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

export interface Item {
  disabled?: boolean;
  external?: boolean;
  icon?: ReactNode;
  items?: Item[];
  isSectionTitle?: boolean;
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
  const uiMode = user?.uiMode;

  return useMemo(() => {
    const homeItem: Item = {
      title: 'Home',
      path: paths.dashboard.home,
      icon: (
        <SvgIcon fontSize="small">
          <FontAwesomeIcon icon={faHouse} />
        </SvgIcon>
      ),
    };

    const cortexItems: Item[] = [];

    // Case-insensitive check for uiMode
    const showBaseFeatures = uiMode?.toLowerCase() === 'all' || uiMode === 'standard' || !uiMode;
    if (showBaseFeatures) {
      cortexItems.push(
        {
          title: 'Triage',
          path: paths.dashboard.triage,
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faSlidersSimple} />
            </SvgIcon>
          ),
        },
        {
          title: 'Atlas',
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faShareNodes} />
            </SvgIcon>
          ),
          items: [
            {
              title: 'Dashboard',
              path: paths.dashboard.atlas,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faHouse} />
                </SvgIcon>
              ),
            },
            {
              title: 'Contacts',
              path: paths.dashboard.atlasContacts,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faShareNodes} />
                </SvgIcon>
              ),
            },
            {
              title: 'Unassigned',
              path: paths.dashboard.atlasUnassigned,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faSlidersSimple} />
                </SvgIcon>
              ),
            },
            {
              title: 'Review queue',
              path: paths.dashboard.atlasReviewQueue,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faBallotCheck} />
                </SvgIcon>
              ),
            },
            {
              title: 'Merge candidates',
              path: paths.dashboard.atlasMergeCandidates,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faShareNodes} />
                </SvgIcon>
              ),
            },
            {
              title: 'Project proposals',
              path: paths.dashboard.atlasProjectProposals,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faTowerObservation} />
                </SvgIcon>
              ),
            },
            {
              title: 'Categories',
              path: paths.dashboard.atlasCategories,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faFolder} />
                </SvgIcon>
              ),
            },
          ],
        },
        {
          title: 'Hub',
          icon: (
            <SvgIcon fontSize="small">
              <FontAwesomeIcon icon={faFolder} />
            </SvgIcon>
          ),
          items: [
            { title: 'Overview', isSectionTitle: true },
            {
              title: 'Dashboard',
              path: paths.dashboard.hub,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faHouse} />
                </SvgIcon>
              ),
            },
            { title: 'Queues', isSectionTitle: true },
            {
              title: 'Triage',
              path: paths.dashboard.hubTriage,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faSlidersSimple} />
                </SvgIcon>
              ),
            },
            {
              title: 'Merge',
              path: paths.dashboard.hubMerge,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faShareNodes} />
                </SvgIcon>
              ),
            },
            {
              title: 'Lifecycle',
              path: paths.dashboard.hubLifecycle,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faTowerObservation} />
                </SvgIcon>
              ),
            },
            { title: 'Registers', isSectionTitle: true },
            {
              title: 'Deals',
              path: paths.dashboard.hubDeals,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faChartMixed} />
                </SvgIcon>
              ),
            },
            {
              title: 'Entities',
              path: paths.dashboard.hubEntities,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faFolder} />
                </SvgIcon>
              ),
            },
            {
              title: 'Suppliers',
              path: paths.dashboard.hubSuppliers,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faBoxesStacked} />
                </SvgIcon>
              ),
            },
            {
              title: 'Investors',
              path: paths.dashboard.hubInvestors,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faLocationDot} />
                </SvgIcon>
              ),
            },
            {
              title: 'Functions',
              path: paths.dashboard.hubFunctions,
              icon: (
                <SvgIcon fontSize="small">
                  <FontAwesomeIcon icon={faConnectdevelop as IconProp} />
                </SvgIcon>
              ),
            },
          ],
        }
      );
    }

    const showAnalyzer = user?.email != null && ANALYZER_ALLOWED_EMAILS.has(user.email.toLowerCase());
    if (showAnalyzer) {
      cortexItems.push({
        title: 'Analyzer',
        path: paths.dashboard.analyzer.index,
        icon: (
          <SvgIcon fontSize="small">
            <FontAwesomeIcon icon={faChartMixed} />
          </SvgIcon>
        ),
      });
    }

    const sections: SectionManager[] = [];

    if (showBaseFeatures) {
      sections.push({ items: [homeItem] });
    }

    if (cortexItems.length > 0) {
      sections.push({ subheader: 'Cortex', items: cortexItems });
    }

    return sections;
  }, [t, uiMode, user?.email]);
};
