import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faListCheck, faUserGroup, faGear, faHouse } from '@fortawesome/pro-light-svg-icons';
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

export interface SectionAdmin {
  items: Item[];
  subheader?: string;
}

export const useSectionsAdmin = () => {
  const { t } = useTranslation();

  return useMemo(() => {
    return [
      {
        // subheader: 'Management',
        items: [
          {
            title: 'Configuration',
            path: paths.dashboard.users.index,
            icon: (
              <SvgIcon fontSize='small'>
                <FontAwesomeIcon icon={faGear} />
              </SvgIcon>
            ),
            items: [
              {
                title: 'Location Types',
                path: paths.dashboard.locationTypes,
              },
              {
                title: 'Ticket Types',
                path: paths.dashboard.ticketTypes.index,
              },
              {
                title: 'Asset Types',
                path: paths.dashboard.assetTypes.index,
              },
            ],
          },
          {
            title: t(tokens.nav.users),
            path: paths.dashboard.users.index,
            icon: (
              <SvgIcon fontSize='small'>
                <FontAwesomeIcon icon={faUserGroup} />
              </SvgIcon>
            ),
          },
          {
            title: t(tokens.nav.auditLog),
            path: paths.dashboard.auditLog.index,
            icon: (
              <SvgIcon fontSize='small'>
                <FontAwesomeIcon icon={faListCheck} />
              </SvgIcon>
            ),
          },
        ],
      },
    ];
  }, [t]);
};
