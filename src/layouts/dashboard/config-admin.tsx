import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelopesBulk,
  faFileCertificate,
  faFolderGear,
  faHouse,
  faListCheck,
  faSquareKanban,
  faUserGroup,
} from '@fortawesome/pro-light-svg-icons';
import { tokens } from 'src/locales/tokens';
import { paths } from 'src/paths';
import { faUsers } from '@fortawesome/pro-regular-svg-icons';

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
            title: 'Templates',
            path: paths.dashboard.users.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faHouse} />
              </SvgIcon>
            ),
            items: [
              {
                title: 'Project',
                path: paths.dashboard.templates.project.index,
              },
              {
                title: 'Location',
                path: paths.dashboard.templates.location.index,
              },
              {
                title: 'Task',
                path: paths.dashboard.templates.task.index,
              },
            ],
          },
          {
            title: t(tokens.nav.users),
            path: paths.dashboard.users.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faUserGroup} />
              </SvgIcon>
            ),
          },
          {
            title: t(tokens.nav.auditLog),
            path: paths.dashboard.auditLog.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faListCheck} />
              </SvgIcon>
            ),
          },
          {
            title: t(tokens.nav.rolePermission),
            path: paths.dashboard.rolePermission.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faSquareKanban} />
              </SvgIcon>
            ),
          },
          {
            title: t(tokens.nav.licenses),
            path: paths.dashboard.licenses.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faFileCertificate} />
              </SvgIcon>
            ),
          },
          {
            title: t(tokens.nav.batches),
            path: paths.dashboard.batches.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faEnvelopesBulk} />
              </SvgIcon>
            ),
          },
          {
            title: 'Preferences',
            path: paths.dashboard.preferences.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faFolderGear} />
              </SvgIcon>
            ),
          },
        ],
      },
    ];
  }, [t]);
};
