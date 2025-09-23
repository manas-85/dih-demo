import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useSettings } from 'src/lib/hooks/use-settings';
import {
  faEnvelope,
  faHouse,
  faListCheck,
  faLocationDot,
  faTowerObservation,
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

export interface Section {
  items: Item[];
  subheader?: string | ReactNode;
}

export const useSections = () => {
  const { t } = useTranslation();
  const settings = useSettings();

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
          // {
          //   title: t(tokens.nav.myTasks),
          //   path: paths.dashboard.mytasks.index,
          //   icon: (
          //     <SvgIcon fontSize="small">
          //       <FontAwesomeIcon icon={faListCheck} />
          //     </SvgIcon>
          //   ),
          // },
          // {
          //   title: t(tokens.nav.myProjects),
          //   path: paths.dashboard.myprojects.index,
          //   icon: (
          //     <SvgIcon fontSize="small">
          //       <FontAwesomeIcon icon={faTowerObservation} />
          //     </SvgIcon>
          //   ),
          // },
          // {
          //   title: 'Locations',
          //   path: paths.dashboard.locations.index,
          //   icon: (
          //     <SvgIcon fontSize="small">
          //       <FontAwesomeIcon icon={faLocationDot} />
          //     </SvgIcon>
          //   ),
          // },
          /* {
            title: 'Events',
            path: paths.dashboard.eventLogs.summary.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faFileChartColumn} />
              </SvgIcon>
            ),
          }, */
          // {
          //   title: 'Messages',
          //   path: paths.dashboard.mail,
          //   icon: (
          //     <SvgIcon fontSize="small">
          //       <FontAwesomeIcon icon={faEnvelope} />
          //     </SvgIcon>
          //   ),
          // },
          // {
          //   title: t(tokens.nav.myWorkOrders),
          //   path: paths.dashboard.ecommerce,
          //   icon: (
          //     <SvgIcon fontSize="small">
          //       <FontAwesomeIcon icon={faSquareKanban} />
          //     </SvgIcon>
          //   ),
          // },
        ],
      },
      /* {
        subheader: (
          <Divider
            sx={(theme) => ({
              borderBottom: '1px solid',
              borderBottomColor:
                theme.palette.mode === 'light' && settings.navColor !== 'evident'
                  ? '#EFF0F2'
                  : '#2D3748',
            })}
          />
        ),
        items: [
          {
            title: 'Events',
            path: paths.dashboard.eventLogs.summary.index,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faFileChartColumn} />
              </SvgIcon>
            ),
          },
          {
            title: 'Inbox',
            path: paths.dashboard.mail,
            icon: (
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faEnvelope} />
              </SvgIcon>
            ),
          },
        ],
      }, */
      // {
      //   subheader: t(tokens.nav.concepts),
      //   items: [
      //     {
      //       title: t(tokens.nav.projects),
      //       path: paths.dashboard.projects.index,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <FontAwesomeIcon icon={faSquareKanban} />
      //         </SvgIcon>
      //       ),
      //     },
      //     {
      //       title: t(tokens.nav.operations),
      //       path: paths.dashboard.products.index,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <FontAwesomeIcon icon={faBriefcase} />
      //         </SvgIcon>
      //       ),
      //       items: [
      //         {
      //           title: t(tokens.nav.workOrder),
      //           path: paths.dashboard.products.index,
      //         },
      //         {
      //           title: t(tokens.nav.tasks),
      //           path: paths.dashboard.products.create,
      //         },
      //         {
      //           title: t(tokens.nav.gis),
      //           path: paths.dashboard.products.create,
      //         },
      //       ],
      //     },
      //     {
      //       title: t(tokens.nav.location),
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <FontAwesomeIcon icon={faLocationDot} />
      //         </SvgIcon>
      //       ),
      //       path: paths.dashboard.orders.index,
      //       items: [
      //         {
      //           title: t(tokens.nav.list),
      //           path: paths.dashboard.orders.index,
      //         },
      //         {
      //           title: t(tokens.nav.details),
      //           path: paths.dashboard.orders.details,
      //         },
      //       ],
      //     },
      //     {
      //       title: t(tokens.nav.finance),
      //       path: paths.dashboard.invoices.index,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <FontAwesomeIcon icon={faCoins} />
      //         </SvgIcon>
      //       ),
      //       items: [
      //         {
      //           title: t(tokens.nav.list),
      //           path: paths.dashboard.invoices.index,
      //         },
      //         {
      //           title: t(tokens.nav.details),
      //           path: paths.dashboard.invoices.details,
      //         },
      //       ],
      //     },
      //     {
      //       title: t(tokens.nav.assets),
      //       path: paths.dashboard.logistics.index,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <FontAwesomeIcon icon={faTruck} />
      //         </SvgIcon>
      //       ),
      //       items: [
      //         {
      //           title: t(tokens.nav.dashboard),
      //           path: paths.dashboard.logistics.index,
      //         },
      //         {
      //           title: t(tokens.nav.fleet),
      //           path: paths.dashboard.logistics.fleet,
      //         },
      //       ],
      //     },
      //     {
      //       title: t(tokens.nav.integrations),
      //       path: paths.dashboard.academy.index,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <FontAwesomeIcon icon={faOutlet} />
      //         </SvgIcon>
      //       ),
      //       items: [
      //         {
      //           title: t(tokens.nav.dashboard),
      //           path: paths.dashboard.academy.index,
      //         },
      //         {
      //           title: t(tokens.nav.course),
      //           path: paths.dashboard.academy.courseDetails,
      //         },
      //       ],
      //     },
      //     {
      //       title: t(tokens.nav.analytics),
      //       path: paths.dashboard.jobs.index,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <FontAwesomeIcon icon={faChartMixed} />
      //         </SvgIcon>
      //       ),
      //       items: [
      //         {
      //           title: t(tokens.nav.browse),
      //           path: paths.dashboard.jobs.index,
      //         },
      //         {
      //           title: t(tokens.nav.details),
      //           path: paths.dashboard.jobs.companies.details,
      //         },
      //         {
      //           title: t(tokens.nav.create),
      //           path: paths.dashboard.jobs.create,
      //         },
      //       ],
      //     },
      //   ],
      // },
      // {
      //   subheader: t(tokens.nav.settings),
      //   items: [
      //     {
      //       title: t(tokens.nav.designer),
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <Users03Icon />
      //         </SvgIcon>
      //       ),
      //       items: [
      //         {
      //           title: t(tokens.nav.projectPlan),
      //         },
      //         {
      //           title: t(tokens.nav.workFlow),
      //         },
      //         {
      //           title: t(tokens.nav.locationTemplate),
      //         },
      //       ],
      //     },
      //     {
      //       title: t(tokens.nav.configuration),
      //       path: paths.pricing,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <GraduationHat01Icon />
      //         </SvgIcon>
      //       ),
      //     },
      //     {
      //       title: t(tokens.nav.management),
      //       path: paths.checkout,
      //       icon: (
      //         <SvgIcon fontSize="small">
      //           <GraduationHat01Icon />
      //         </SvgIcon>
      //       ),
      //     },
      //   ],
      // },
    ];
  }, [t]);
};
