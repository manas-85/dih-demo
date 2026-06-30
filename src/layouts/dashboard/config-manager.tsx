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

  faInbox,

  faThumbtack,

  faTableCells,

  faUserGroup,

  faScaleBalanced,

  faChartLine,

  faGlobe,

  faCode,

  faLayerGroup,

  faUser,

  faCircle,

} from '@fortawesome/pro-light-svg-icons';

import { paths } from 'src/paths';

import { useAuthStore } from 'src/lib/stores/auth-store';

import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';

import { IconProp } from '@fortawesome/fontawesome-svg-core';

import { NavBadge } from './vertical-layout/nav-badge';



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

  count?: number;

  dividerBefore?: boolean;

  items: Item[];

  subheader?: string;

}



/** Emails that can see the Analyzer nav item (compared case-insensitively). */

const ANALYZER_ALLOWED_EMAILS = new Set([

  'farman.hasnain@getfieldforce.com',

  'jahanzaib.abdullah@getfieldforce.com',

]);



const countBadge = (value: number | string) => <NavBadge variant="count">{value}</NavBadge>;

const mutedBadge = (value: number | string) => <NavBadge variant="muted">{value}</NavBadge>;

const statusBadge = (value: string) => <NavBadge variant="status">{value}</NavBadge>;

const accentBadge = (value: string) => <NavBadge variant="accent">{value}</NavBadge>;



export const useSectionsManager = () => {

  const { t } = useTranslation();

  const user = useAuthStore((state) => state.user);

  const uiMode = user?.uiMode;



  return useMemo(() => {

    const cortexItems: Item[] = [];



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

    let workspaceItems: Item[] = [];
    let productItems: Item[] = [];
    let buildItems: Item[] = [];
    let adminItems: Item[] = [];

    if (showBaseFeatures) {
      workspaceItems = [

        {

          title: 'Home',

          path: paths.dashboard.home,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faHouse} />

            </SvgIcon>

          ),

          label: accentBadge('P/A'),

        },

        {

          title: 'Inbox',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faInbox} />

            </SvgIcon>

          ),

          label: countBadge(3),

        },

        {

          title: 'Pinned',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faThumbtack} />

            </SvgIcon>

          ),

          label: mutedBadge(5),

        },

      ];



      productItems = [

        {

          title: 'Diligence',

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faBallotCheck} />

            </SvgIcon>

          ),

          label: countBadge(39),

          items: [

            { title: 'Workbench Home', disabled: true },

            { title: 'My Reviews', disabled: true, label: countBadge(39) },

            { title: 'Provisioning', disabled: true },

          ],

        },

        {

          title: 'Investors',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faTableCells} />

            </SvgIcon>

          ),

          label: mutedBadge(2),

        },

        {

          title: 'Relationships',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faUserGroup} />

            </SvgIcon>

          ),

        },

        {

          title: 'Legal',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faScaleBalanced} />

            </SvgIcon>

          ),

          label: countBadge(3),

        },

        {

          title: 'Asset Ops',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faChartLine} />

            </SvgIcon>

          ),

          label: statusBadge('V0'),

        },

        {

          title: 'Market Intel',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faGlobe} />

            </SvgIcon>

          ),

          label: statusBadge('PHASE 2'),

        },

      ];



      buildItems = [

        {

          title: 'Workflow Studio',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faCode} />

            </SvgIcon>

          ),

          label: mutedBadge(12),

        },

      ];



      adminItems = [

        {

          title: 'Audit Log',

          path: paths.dashboard.auditLog.index,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faLayerGroup} />

            </SvgIcon>

          ),

        },

        {

          title: 'Team',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faUser} />

            </SvgIcon>

          ),

        },

        {

          title: 'Settings',

          disabled: true,

          icon: (

            <SvgIcon fontSize="small">

              <FontAwesomeIcon icon={faCircle} />

            </SvgIcon>

          ),

        },

      ];

      sections.push({ subheader: 'Workspace', items: workspaceItems });
    }

    if (cortexItems.length > 0) {
      sections.push({ subheader: 'Cortex', items: cortexItems });
    }

    if (showBaseFeatures) {
      sections.push({ subheader: 'Products', items: productItems });
      sections.push({ subheader: 'Build', items: buildItems, dividerBefore: true });
      sections.push({ subheader: 'Admin', items: adminItems });
    }



    return sections;

  }, [t, uiMode, user?.email]);

};


