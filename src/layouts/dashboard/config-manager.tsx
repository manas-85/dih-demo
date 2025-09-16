import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelope,
  faFileChartColumn,
  faHouse,
  faListCheck,
  faLocationDot,
  faTowerObservation,
  faBallotCheck,
  faBoxesStacked,
} from '@fortawesome/pro-light-svg-icons';
import { tokens } from 'src/locales/tokens';
import { paths } from 'src/paths';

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

  return useMemo(() => {
    return [
      {
        items: [
          {
            title: t(tokens.nav.dashboard),
            path: paths.dashboard.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faHouse} />
              </SvgIcon>
            ),
          },
          {
            title: t(tokens.nav.myProjects),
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
            // items: [
            //   {
            //     title: 'Asset Management',
            //     path: paths.dashboard.assets.assetManagement.index,
            //   },
            //   {
            //     title: 'Asset Movement',
            //     path: paths.dashboard.assets.assetMovement.index,
            //   },
            // ],
          },
          {
            title: t(tokens.nav.myTasks),
            path: paths.dashboard.mytasks.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faListCheck} />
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
          },
        ],
      },
    ];
  }, [t]);
};
