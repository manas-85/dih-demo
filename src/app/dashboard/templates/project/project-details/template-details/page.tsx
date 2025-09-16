'use client';

import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useTheme } from '@mui/material/styles';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { paths } from 'src/paths';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Avatar,
  AvatarGroup,
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  Icon,
  IconButton,
  LinearProgress,
  LinearProgressProps,
  Link,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  SvgIcon,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Divider,
  Button,
  OutlinedInput,
  InputAdornment,
} from '@mui/material';
import { Scrollbar } from 'src/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleDown,
  faFileExport,
  faTriangleExclamation,
  faPrint,
  faTimer,
  faBallotCheck,
  faPlus,
  faLinkSlash,
  faHandshake,
  faCheck,
  faClipboardList,
  faFilePen,
  faVanShuttle,
  faBoxOpen,
  faChartMixed,
} from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faClock, faCircle, faComment } from '@fortawesome/pro-solid-svg-icons';
import CircleIcon from '@mui/icons-material/Circle';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import CustomGroupButton from 'src/custom-components/custom-group-button/custom-group-button';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  convertHexToRGBA,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  NoRowsWithMsg,
  StyledDataGrid,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  GridColDef,
  GridDensity,
  GridFilterModel,
  GridPaginationModel,
  GridRowSelectionModel,
  GridValidRowModel,
} from '@mui/x-data-grid-premium';
import { SeverityPill } from 'src/components/severity-pill';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import { TicketsEdit } from 'src/app/dashboard/tickets/tickets-edit-drawer/customTicketsEdit';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {
  faSquareExclamation,
  faMagnifyingGlass,
  faXmark,
  faArrowUp,
} from '@fortawesome/pro-regular-svg-icons';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  maintenanceType,
  linkedAssetDrawerRows,
  linkedMoveRequestDrawerRows,
} from 'src/app/dashboard/tickets/table-data/ticket-table';
import { CoinsStacked04 } from '@untitled-ui/icons-react';
import { LinkedTicketsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-tickets-details-drawer';
import { LinkedAssetsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-assets-details-drawer';
import { LinkedMoveRequestDetailsDrawer } from 'src/sections/dashboard/tickets/linked-move-req-details-drawer';
import { truncate } from 'node:fs';
import { ProjectPlanBuilder } from '../../project-plan-builder/projectPlanBuilder';

const Page = () => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const [isStep, setStep] = useState<number>(1);
  const [isStepMethod, setStepMethod] = useState<string>('Blank Plan');
  const [isViewModeOnly, setViewModeOnly] = useState<boolean>(true);
  const [isReset, setReset] = React.useState<boolean>(false);
  const { setComponent } = useUI<UiContextType>();
  const LinkedTicketsDetailsDialog = useDialog();
  const LinkedAssetsDetailsDialog = useDialog();
  const LinkedMoveRequestDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const theme = useTheme();
  const router = useRouter();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1368));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';

  // ---------------------------------------------------------------------------------------------

  const [currentTab, setCurrentTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [expandedPanel1, setExpandedPanel1] = useState<boolean>(false);
  const [expandedPanel2, setExpandedPanel2] = useState<boolean>(false);
  const [expandedPanel3, setExpandedPanel3] = useState<boolean>(false);
  const [expandedPanel4, setExpandedPanel4] = useState<boolean>(false);
  const [expandedPanel5, setExpandedPanel5] = useState<boolean>(false);
  const [expandedPanel6, setExpandedPanel6] = useState<boolean>(false);
  const [expandedPanel7, setExpandedPanel7] = useState<boolean>(false);

  // ----------------------------------------------------Handle Functions---------------------------------------------

  const handleExpandAll = () => {
    setExpandedPanel1(true);
    setExpandedPanel2(true);
    setExpandedPanel3(true);
    setExpandedPanel4(true);
    setExpandedPanel5(true);
    setExpandedPanel6(true);
    setExpandedPanel7(true);
  };

  const handleCollapseAll = () => {
    setExpandedPanel1(false);
    setExpandedPanel2(false);
    setExpandedPanel3(false);
    setExpandedPanel4(false);
    setExpandedPanel5(false);
    setExpandedPanel6(false);
    setExpandedPanel7(false);
  };

  const handleClose = () => {
    setAnchorEl(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  // ---------------------------------------------------------------------------------------------

  const queryRef = useRef<HTMLInputElement | null>(null);

  const [openComments, setOpenComments] = React.useState(false);
  const handleCommentsClose = () => {
    setOpenComments(false);
  };
  const handleCommentsOpen = () => {
    setOpenComments(true);
  };

  const [searchTermComments, setSearchTermComments] = useState('');

  const [searchCommentsInput, setSearchCommentsInput] = useState<string>('');

  const handleSearchCommentsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value.toLowerCase();
    setSearchTermComments(term);
  };

  const clearSearchComments = () => {
    setSearchTermComments('');
  };

  // ---------------------------------------------------------------------------------------------
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.templates.project.index}
                    variant="h2"
                  >
                    Project Plan Templates
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G Deployement
                  </Link>
                </Breadcrumbs>
                {/* <FavIcon /> */}
              </Stack>
            </>
          }
          showProjectInfo={false}
          subTitle="Deploy cutting-edge 5G RAN technology to enhance network performance"
        />
      );
    }
  }, [isMounted, setComponent]);
  return (
    <>
      <ProjectPlanBuilder
        isStep={isStep}
        setStep={setStep}
        isStepMethod={isStepMethod}
        setStepMethod={setStepMethod}
        viewRightPanel={false}
        isViewModeOnly={isViewModeOnly}
        setViewModeOnly={setViewModeOnly}
        templateTitle="5G Deployement"
        templateDescription="Deploy cutting-edge 5G RAN technology to enhance network performance"
      />
    </>
  );
};

export default Page;
