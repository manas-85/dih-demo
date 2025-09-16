'use client';

import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  Chip,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Stack,
  SvgIcon,
  TextField,
  Typography,
  styled,
  Skeleton,
  Checkbox,
  Link,
  Menu,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, { AccordionSummaryProps } from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import React, { useMemo, useState, useEffect, useRef, ElementRef } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import CloseIcon from '@mui/icons-material/Close';
import {
  DataGridPro,
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  useGridApiRef,
  GridToolbarQuickFilter,
  GridDensity,
} from '@mui/x-data-grid-pro';
import NavInfo from 'src/sections/dashboard/licenses/nav-info';
import { debounce } from '@mui/material/utils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faEllipsisStrokeVertical,
  faFile,
  faFileExport,
  faPlus,
  faTableColumns,
  faTrash,
  faUser,
  faUsers,
  faArrowsRotate,
  faUserSlash,
  faUsersSlash,
  faFileCertificate,
  faBan,
} from '@fortawesome/pro-light-svg-icons';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { SeverityPill } from 'src/components/severity-pill';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { common } from '@mui/material/colors';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type DataRowModel = {
  users: string;
  licensesType: string;
  status: string;
  start: string;
  end: string;
  options: string;
};

type AppliedFilters = {
  license: string[];
  status: string[];
  assignedDate: Date[];
  expirationDate: Date[];
};

const yourAssigneesArray = [
  { id: '1', name: 'Olivia Thomas', role: 'Project Manager' },
  { id: '2', name: 'David Taylor', role: 'Project Manager' },
  { id: '3', name: 'Eva Wilson', role: 'Project Manager' },
  { id: '4', name: 'Simon Moore', role: 'Location Manager' },
  { id: '5', name: 'Zoe Jackson', role: 'Project Manager' },
  { id: '6', name: 'Nick Garcia', role: 'Field Operations Engineer' },
  { id: '7', name: 'Sara Miller', role: 'System Admin' },
  { id: '8', name: 'Jamie Anderson', role: 'Field Operations Manager' },
  { id: '9', name: 'Max Harris', role: 'System Admin' },
  { id: '10', name: 'Amy Clark', role: 'Field Operations Manager' },
  { id: '11', name: 'Isaac Daniel', role: 'Field Operations Manager' },
  { id: '12', name: 'Wallace Hinnant', role: 'Project Manager' },
  { id: '13', name: 'Mark Cooper', role: 'Field Operations Engineer' },
  { id: '14', name: 'Sophia Bailey', role: 'Field Operations Engineer' },
  { id: '15', name: 'Ethan Foster', role: 'Construction Vendor' },
  { id: '16', name: 'Grace Russell', role: 'Project Manager' },
  { id: '17', name: 'James Brooks', role: 'Project Manager' },
  { id: '18', name: 'Chloe Murphy', role: 'Location Manager' },
  { id: '19', name: 'Alice Spencer', role: 'Location Manager' },
  { id: '20', name: 'Calvin Armstrong', role: 'Construction Vendor' },
  { id: '21', name: 'Nora Kennedy', role: 'Project Manager' },
  { id: '22', name: 'Shane Butler', role: 'Supply Chain Manager' },
  { id: '23', name: 'Ross Pearson', role: 'Supply Chain Manager' },
  { id: '24', name: 'Matthew Pattison', role: 'Inventory Control Manager' },
  { id: '25', name: 'Jason Stewart', role: 'Inventory Control Manager' },
  { id: '26', name: 'Laura Phillips', role: 'Field Operations Engineer' },
  { id: '27', name: 'Aaron Johnson', role: 'Supply Chain Manager' },
  { id: '28', name: 'Victoria Reed', role: 'Field Operations Manager' },
  { id: '29', name: 'Derek Adams', role: 'Supply Chain Manager' },
  { id: '30', name: 'Daniel Martinez', role: 'SAQ Vendor' },
  { id: '31', name: 'Natalie Evans', role: 'Field Operations Manager' },
  { id: '32', name: 'Brandon Parker', role: 'SAQ Vendor' },
  { id: '33', name: 'Megan Turner', role: 'Field Operations Engineer' },
  { id: '34', name: 'Eric White', role: 'Field Operations Engineer' },
  { id: '35', name: 'Rachel Lewis', role: 'SAQ Vendor' },
  { id: '36', name: 'Gregory Collins', role: 'CEO' },
  { id: '37', name: 'Diana Hughes', role: 'Project Manager' },
  { id: '38', name: 'Peter Roberts', role: 'System Admin' },
  { id: '39', name: 'Karen Green', role: 'Logistics Coordinator' },
  { id: '40', name: 'Charles King', role: 'SAQ Vendor' },
  { id: '41', name: 'Jessica Wright', role: 'Field Operations Engineer' },
  { id: '42', name: 'Benjamin Scott', role: 'Field Operations Engineer' },
  { id: '43', name: 'Katherine Young', role: 'COO' },
  { id: '44', name: 'Andrew Lee', role: 'Logistics Coordinator' },
  { id: '45', name: 'Kimberly Hall', role: 'Field Operations Engineer' },
  { id: '46', name: 'Justin Baker', role: 'Location Manager' },
  { id: '47', name: 'Elizabeth Perez', role: 'Construction Vendor' },
  { id: '48', name: 'Anthony Rivera', role: 'Construction Vendor' },
  { id: '49', name: 'Stephanie Cox', role: 'Location Manager' },
  { id: '50', name: 'Christopher Walker', role: 'Logistics Coordinator' },
];

const rows = [
  {
    id: 0,
    users: 'Olivia Thomas',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 1,
    users: 'David Taylor',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 2,
    users: 'Eva Wilson',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 3,
    users: 'Simon Moore',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 30, 2024',
    end: 'April 30, 2025',
  },
  {
    id: 4,
    users: 'Zoe Jackson',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 30, 2024',
    end: 'April 30, 2025',
  },
  {
    id: 5,
    users: 'Nick Garcia',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 12, 2024',
    end: 'May 12, 2025',
  },
  {
    id: 6,
    users: 'Sara Miller',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 6, 2024',
    end: 'April 6, 2025',
  },
  {
    id: 7,
    users: 'Jamie Anderson',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 18, 2024',
    end: 'April 18, 2025',
  },
  {
    id: 8,
    users: 'Max Harris',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 17, 2024',
    end: 'May 17, 2025',
  },
  {
    id: 9,
    users: 'Amy Clark',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 30, 2024',
    end: 'March 30, 2025',
  },
  {
    id: 10,
    users: 'Isaac Daniel',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 29, 2024',
    end: 'April 29, 2025',
  },
  {
    id: 11,
    users: 'Wallace Hinnant',
    licensesType: 'Premium',
    status: 'Expired',
    statusColor: '#F20303',
    statusBgOpacity: 0.1,
    start: 'January 30, 2024',
    end: 'July 30, 2024',
  },
  {
    id: 12,
    users: 'Mark Cooper',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 12, 2024',
    end: 'April 12, 2025',
  },
  {
    id: 13,
    users: 'Sophia Bailey',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 6, 2024',
    end: 'April 6, 2025',
  },
  {
    id: 14,
    users: 'Ethan Foster',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 15,
    users: 'Grace Russell',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 16,
    users: 'James Brooks',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 17,
    users: 'Chloe Murphy',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 30, 2024',
    end: 'April 30, 2025',
  },
  {
    id: 18,
    users: 'Alice Spencer',
    licensesType: 'Premium',
    status: 'Expired',
    statusColor: '#F20303',
    statusBgOpacity: 0.1,
    start: 'January 30, 2024',
    end: 'July 30, 2024',
  },
  {
    id: 19,
    users: 'Calvin Armstrong',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 12, 2024',
    end: 'May 12, 2025',
  },
  {
    id: 20,
    users: 'Nora Kennedy',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 6, 2024',
    end: 'April 6, 2025',
  },
  {
    id: 21,
    users: 'Shane Butler',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 18, 2024',
    end: 'April 18, 2025',
  },
  {
    id: 22,
    users: 'Ross Pearson',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 17, 2024',
    end: 'May 17, 2025',
  },
  {
    id: 23,
    users: 'Matthew Pattison',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 30, 2024',
    end: 'March 30, 2025',
  },
  {
    id: 24,
    users: 'Jason Stewart',
    licensesType: 'Premium',
    status: 'Revoked',
    statusColor: '#E4A11B',
    statusBgOpacity: 0.1,
    start: 'April 29, 2024',
    end: '',
  },
  {
    id: 25,
    users: 'Laura Phillips',
    licensesType: 'Standard',
    status: 'Revoked',
    statusColor: '#E4A11B',
    statusBgOpacity: 0.1,
    start: 'May 6, 2024',
    end: '',
  },
  {
    id: 26,
    users: 'Aaron Johnson',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 12, 2024',
    end: 'April 12, 2025',
  },
  {
    id: 27,
    users: 'Victoria Reed',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 6, 2024',
    end: 'April 6, 2025',
  },
  {
    id: 28,
    users: 'Derek Adams',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 29,
    users: 'Daniel Martinez',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 30,
    users: 'Natalie Evans',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 29, 2024',
    end: 'March 29, 2025',
  },
  {
    id: 31,
    users: 'Brandon Parker',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 30, 2024',
    end: 'April 30, 2025',
  },
  {
    id: 32,
    users: 'Megan Turner',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 30, 2024',
    end: 'April 30, 2025',
  },
  {
    id: 33,
    users: 'Eric White',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 12, 2024',
    end: 'May 12, 2025',
  },
  {
    id: 34,
    users: 'Rachel Lewis',
    licensesType: 'Standard',
    status: 'Expired',
    statusColor: '#F20303',
    statusBgOpacity: 0.1,
    start: 'January 30, 2024',
    end: 'July 30, 2024',
  },
  {
    id: 35,
    users: 'Gregory Collins',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 18, 2024',
    end: 'April 18, 2025',
  },
  {
    id: 36,
    users: 'Diana Hughes',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 17, 2024',
    end: 'May 17, 2025',
  },
  {
    id: 37,
    users: 'Peter Roberts',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 30, 2024',
    end: 'March 30, 2025',
  },
  {
    id: 38,
    users: 'Karen Green',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 29, 2024',
    end: 'April 29, 2025',
  },
  {
    id: 39,
    users: 'Charles King',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 6, 2024',
    end: 'May 6, 2025',
  },
  {
    id: 40,
    users: 'Jessica Wright',
    licensesType: 'Standard',
    status: 'Expired',
    statusColor: '#F20303',
    statusBgOpacity: 0.1,
    start: 'January 30, 2024',
    end: 'July 30, 2024',
  },
  {
    id: 41,
    users: 'Benjamin Scott',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 6, 2024',
    end: 'April 6, 2025',
  },
  {
    id: 42,
    users: 'Katherine Young',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 6, 2024',
    end: 'April 6, 2025',
  },
  {
    id: 43,
    users: 'Andrew Lee',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 18, 2024',
    end: 'April 18, 2025',
  },
  {
    id: 44,
    users: 'Kimberly Hall',
    licensesType: 'Standard',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'May 17, 2024',
    end: 'May 17, 2025',
  },
  {
    id: 45,
    users: 'Justin Baker',
    licensesType: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'March 30, 2024',
    end: 'March 30, 2025',
  },
  {
    id: 46,
    users: 'Elizabeth Perez',
    licensesType: 'Standard',
    status: 'Expired',
    statusColor: '#F20303',
    statusBgOpacity: 0.1,
    start: 'January 30, 2024',
    end: 'July 30, 2024',
  },
  {
    id: 47,
    users: 'Anthony Rivera',
    licensesType: 'Standard',
    status: 'Expired',
    statusColor: '#F20303',
    statusBgOpacity: 0.1,
    start: 'January 30, 2024',
    end: 'July 30, 2024',
  },
  {
    id: 48,
    users: 'Stephanie Cox',
    licensesType: 'Premium',
    status: 'Revoked',
    statusColor: '#E4A11B',
    statusBgOpacity: 0.1,
    start: 'April 12, 2024',
    end: 'April 12, 2025',
  },
  {
    id: 49,
    users: 'Christopher Walker',
    licensesType: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    start: 'April 6, 2024',
    end: 'April 6, 2025',
  },
];

const License = [
  {
    id: 0,
    name: 'Standard',
  },
  {
    id: 1,
    name: 'Premium',
  },
  {
    id: 2,
    name: 'Enterprise',
  },
];

interface CustomAccordionProps {
  expanded: boolean;
}

const Accordion = styled((props: AccordionProps) => (
  <MuiAccordion
    disableGutters
    elevation={0}
    square
    {...props}
  />
))(({ theme }) => ({
  border: `1px solid #E3E3E3`,
  backgroundColor: '#FFFFFF',
  borderRadius: '10px',
  overflow: 'hidden',
  '&:not(:last-child)': {
    borderBottom: 2,
  },
  '&::before': {
    display: 'none',
  },
}));

const AccordionSummary = styled((props: AccordionSummaryProps & CustomAccordionProps) => (
  <MuiAccordionSummary {...props}>
    <div
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
      }}
    >
      {props.children}
      <ExpandMoreIcon
        sx={{
          fontSize: '1.5rem',
          transform: props.expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s ease',
          marginLeft: 'auto',
        }}
      />
    </div>
  </MuiAccordionSummary>
))(({ theme }) => ({
  backgroundColor:
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, .05)' : 'rgba(0, 0, 0, .03)',
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
  borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

const convertHexToRGBA = (hexCode: string, opacity = 1) => {
  let hex = hexCode.replace('#', '');

  if (hex.length === 3) {
    hex = `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  /* Backward compatibility for whole number based opacity values. */
  if (opacity > 1 && opacity <= 100) {
    opacity = opacity / 100;
  }

  return `rgba(${r},${g},${b},${opacity})`;
};

const Page = () => {
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const { setComponent } = useUI<UiContextType>();

  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

  const [anchorRevokedBtn, setAnchorRevokedBtn] = React.useState<null | HTMLElement>(null);
  const openRevokedBtn = Boolean(anchorRevokedBtn);

  const [anchorExpiredBtn, setAnchorExpiredBtn] = React.useState<null | HTMLElement>(null);
  const openExpiredBtn = Boolean(anchorExpiredBtn);

  const [selectAll, setSelectAll] = React.useState(false);
  const [isRowLevelAction, setRowLevelAction] = React.useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isRevokeDialogOpen, setRevokeDialogOpen] = React.useState(false);
  const [isRenewDialogOpen, setRenewDialogOpen] = React.useState(false);
  const [isRestoreDialogOpen, setRestoreDialogOpen] = React.useState(false);
  const [totalUsersCount, setTotalUsersCount] = React.useState<number>(yourAssigneesArray.length);
  const [selectedUsersCount, setSelectedUsersCount] = React.useState<number>(0);

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [license, setLicense] = useState<filterHeaderType[]>([]);
  const [status, setStatus] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Assigned Date': null,
    'Expiration Date': null,
  });

  const [initialLicense, setInitialLicense] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState({
    license: [],
    status: [],
    assignedDate: [],
    expirationDate: [],
  });

  // This function updates the specific date filter in the state
  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };

  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    License: {
      name: 'license',
      items: license,
      onChange: setLicense,
      isExpanded: true,
      fieldType: 'text',
    },
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text',
    },
    'Assigned Date': {
      name: 'Assigned Date',
      value: dateFilters['Assigned Date'], // Use dateFilters for this field
      onChange: handleDateChange('Assigned Date'), // Use generic date change handler
      fieldType: 'date', // Date field
    },
    'Expiration Date': {
      name: 'Expiration Date',
      value: dateFilters['Expiration Date'], // Use dateFilters for this field
      onChange: handleDateChange('Expiration Date'), // Use generic date change handler
      fieldType: 'date', // Date field
    },
  };

  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return rows.filter((row) => {
      let matches = true;

      if (appliedFilters?.license?.length > 0) {
        matches = matches && appliedFilters.license?.some((license) => row.licensesType === license);
      }

      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.status === status);
      }

      if (Array.isArray(appliedFilters?.assignedDate) && appliedFilters?.assignedDate?.length > 0) {
        const date = new Date(row?.start);
        // console.log('date', date);
        const selectedDate = new Date(appliedFilters?.assignedDate[0]);

        matches =
          matches &&
          date.getFullYear() === selectedDate.getFullYear() &&
          date.getMonth() === selectedDate.getMonth() &&
          date.getDate() === selectedDate.getDate();
      }

      if (
        Array.isArray(appliedFilters?.expirationDate) &&
        appliedFilters?.expirationDate?.length > 0
      ) {
        const date = new Date(row?.end);
        const selectedDate = new Date(appliedFilters?.expirationDate[0]);

        matches =
          matches &&
          date.getFullYear() === selectedDate.getFullYear() &&
          date.getMonth() === selectedDate.getMonth() &&
          date.getDate() === selectedDate.getDate();
      }
      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      license: [],
      status: [],
      assignedDate: [],
      expirationDate: [],
    });
    setLicense(initialLicense);
    setStatus(initialStatus);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
    }
  };

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach((key) => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length; // Count each individual filter in the array
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1; // Count date or other non-array filters as 1
      }
    });
    return count;
  }, [appliedFilters]);

  const onCustomFilterButtonClick = () => {
    console.log('Custom button clicked');
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  function handleAssigneeToggle(assignee: string) {
    setSelectedAssignee((prevSelectedAssignee) => {
      let updatedSelectedAssignee = [...prevSelectedAssignee];

      if (prevSelectedAssignee.includes(assignee)) {
        setSelectedUsersCount((prevCount) => prevCount - 1);
        updatedSelectedAssignee = prevSelectedAssignee.filter((selected) => selected !== assignee);
      } else {
        setSelectedUsersCount((prevCount) => prevCount + 1);
        updatedSelectedAssignee.push(assignee);
      }
      const allAssigneesSelected = updatedSelectedAssignee.length === yourAssigneesArray.length;
      setSelectAll(allAssigneesSelected);

      return updatedSelectedAssignee;
    });
  }

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedAssignee([]);
      setSelectedUsersCount(0);
    } else {
      const allUserNames = yourAssigneesArray.map((user) => user.name);
      setSelectedAssignee(allUserNames);
      setSelectedUsersCount(allUserNames.length);
    }
    setSelectAll(!selectAll);
  };

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleRevokedBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorRevokedBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const handleExpiredBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorExpiredBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setRevokeDialogOpen(false);
    setRestoreDialogOpen(false);
    setRenewDialogOpen(false);
    setTimeout(() => {
      setRowLevelAction(false);
    }, 1000);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setAnchorRevokedBtn(null);
    setAnchorExpiredBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'users',
      headerName: 'Users',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                USERS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'licensesType',
      headerName: 'License',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                LICENSE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <SeverityPill
              sx={(theme) => ({
                color: params.row.statusColor,
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? 'transparent'
                    : convertHexToRGBA(params.row.statusColor, params.row.statusBgOpacity),
                borderColor: params.row.statusColor,
                borderStyle: 'solid',
                borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
              })}
            >
              {params.value}
            </SeverityPill>
          )}
        </>
      ),
    },
    {
      field: 'start',
      headerName: 'Assigned Date',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                ASSIGNED DATE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'end',
      headerName: 'Expiration Date',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                EXPIRATION DATE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'Actions',
      filterable: false,
      hideable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      minWidth: 60,
      flex: 0.1,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={40}
              height={40}
              animation="wave"
              variant="rounded"
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                if (params.row.status === 'Active') {
                  handleProjectBtn(e, params.row.id);
                } else if (params.row.status === 'Revoked') {
                  handleRevokedBtn(e, params.row.index);
                } else if (params.row.status === 'Expired') {
                  handleExpiredBtn(e, params.row.index);
                }
              }}
            >
              <FontAwesomeIcon
                icon={faEllipsisStrokeVertical}
                fontSize="18px"
              />
            </IconButton>
          )}
        </>
      ),
    },
  ];
  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map((column) => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      if (category) {
        return {
          name: category.name,
          items: category.items || [], // For checkbox-based categories
          value: category.value || null, // For date-based categories
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          fieldType: category.fieldType,
        };
      }
      return null; // Skip columns that don't have a matching category
    })
    .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

  //   ----------------------------------------------------------------------------------------------------------------

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  /* const [searchValue, setSearchValue] = React.useState('');

  const apiRef = useGridApiRef();

  const updateSearchValue = React.useMemo(() => {
    return debounce((newValue) => {
      apiRef.current.setQuickFilterValues(newValue.split(' ').filter((word: any) => word !== ''));
    }, 500);
  }, [apiRef]); */

  /* function handleSearchValueChange(event: any) {
    const newValue = event.target.value;
    setSearchValue(newValue);
    updateSearchValue(newValue);
    reFocus();
  }

  function reFocus() {
    setTimeout(() => {
      document.getElementById('searchInput')?.focus();
    }, 50);
  } */

  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [expanded, setExpanded] = React.useState<string | false>(false);

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  const { showSnackbar } = useUI();

  interface StyledBadgeProps {
    bgColor?: string;
  }

  const StyledBadge = styled(Badge)<StyledBadgeProps>(({ theme, bgColor }) => ({
    '& .MuiBadge-badge': {
      backgroundColor: bgColor || theme.palette.primary.main,
      color: bgColor || theme.palette.primary.contrastText,
      boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
    },
    '@keyframes ripple': {
      '0%': {
        transform: 'scale(.8)',
        opacity: 1,
      },
      '100%': {
        transform: 'scale(2.4)',
        opacity: 0,
      },
    },
  }));

  const handleChange = (panel: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
    setExpanded(newExpanded ? panel : false);
  };

  const [isSelectedAssignee, setSelectedAssignee] = React.useState<string[]>([]);

  function stringToColor(string: string) {
    let hash = 0;
    let i;

    /* eslint-disable no-bitwise */
    for (i = 0; i < string.length; i += 1) {
      hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }

    let color = '#';

    for (i = 0; i < 2; i += 1) {
      const value = (hash >> (i * 8)) & 0xff;
      const lightValue = Math.round(value * 0.5) + 128;
      color += `00${lightValue.toString(15)}`.slice(-2);
    }
    /* eslint-enable no-bitwise */

    return color;
  }

  function stringAvatar(name: string) {
    return {
      sx: {
        bgcolor: stringToColor(name),
      },
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }
  const [openUser, setOpenUser] = React.useState(false);

  const userModalOpen = () => {
    setOpenUser(true);
  };

  const userModalClose = () => {
    setOpenUser(false);
  };

  const theme = useTheme();
  const macUp = useMediaQuery((theme: Theme) => theme.breakpoints.down(1400));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const smallLaptopSize = useMediaQuery(theme.breakpoints.down(1367));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));

  useEffect(() => {
    const licenseCountMap: { [key: string]: number } = {};
    const statusCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((userRows) => {
      const { licensesType, status } = userRows;

      licenseCountMap[licensesType] = (licenseCountMap[licensesType] || 0) + 1;
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;
    });

    // Helper function to convert count map to array of objects and sort alphabetically
    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1, // Assign a unique id based on the index
          label: key,
          count: countMap[key],
          checked: false, // Default value for checked
        }))
        .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label

    setLicense(mapToArray(licenseCountMap));
    setStatus(mapToArray(statusCountMap));

    // Store initial states
    setInitialLicense(mapToArray(licenseCountMap));
    setInitialStatus(mapToArray(statusCountMap));
  }, []);
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Licenses"
          showProjectInfo={true}
          subTitle="Assign and manage user licenses to ensure proper access and compliance"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box>
      <Stack
        pb={2}
        pt={2}
      >
        <Grid
          container
          disableEqualOverflow
          spacing={2}
        >
          <Grid
            xs={12}
            md={6}
            lg={3}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title="Total Users"
              amount="50"
              avatarIcon={faUsers}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
            />
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={3}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title="STANDARD"
              amount="15"
              avatarIcon={faFile}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
            />
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={3}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title=" PREMIUM"
              amount="24"
              avatarIcon={faFile}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
            />
          </Grid>
          <Grid
            xs={12}
            md={6}
            lg={3}
          >
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showTitleAndValue={true}
              showAmount={true}
              title="ENTERPRISE"
              amount="11"
              avatarIcon={faFile}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
            />
          </Grid>
          {/* <Grid
            xs={12}
            md={6}
            lg={3}
          >
            <Card sx={{ ...(loading ? {} : { backgroundColor: 'primary.main' }) }}>
              {loading ? (
                <Skeleton
                  animation="wave"
                  variant="rounded"
                  height={102}
                  width={390}
                />
              ) : (
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                  sx={{ py: 1.75, px: 3 }}
                >
                  <Stack
                    spacing={1}
                    sx={{ flexGrow: 1 }}
                  >
                    <Stack
                      alignItems="right"
                      spacing={0}
                    >
                      <Typography
                        color="common.white"
                        variant="overline"
                      >
                        Enterprise Licenses
                      </Typography>
                      <Stack
                        direction="row"
                        spacing="auto"
                      >
                        <Stack>
                          <Typography
                            variant="h6"
                            color="common.white"
                          >
                            Standard
                          </Typography>
                          <Typography
                            variant="h5"
                            color="common.white"
                          >
                            200
                          </Typography>
                        </Stack>
                        <Divider
                          orientation="vertical"
                          flexItem
                          sx={{ borderColor: common.white }}
                        />
                        <Stack>
                          <Typography
                            variant="h6"
                            color="common.white"
                          >
                            Advanced
                          </Typography>
                          <Typography
                            variant="h5"
                            color="common.white"
                          >
                            100
                          </Typography>
                        </Stack>
                      </Stack>
                    </Stack>
                  </Stack>
                </Stack>
              )}
            </Card>
          </Grid> */}
        </Grid>
      </Stack>
      <Card>
        <div style={{ height: 'calc(100vh - 234px)' }}>
          <StyledDataGrid
            rows={customFilteredRows}
            columns={columns}
            sx={dataGridStylesListView}
            density={density}
            onDensityChange={(newDensity) => setDensity(newDensity)}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
            }}
            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            disableVirtualization
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                ...(isFilterActive === false && {
                  placement: 'bottom-end',
                }),
              },
              toolbar: {
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                showCreateButton: true,
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                buttonText: 'Assign License',
                singleButtonIcon: faPlus,
                onCreateButtonClick: userModalOpen,
                RowSelectionModel: rowSelectionModel,
                showCustomMenuButton: false,
                showTrashButton: false,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showEllipsisButton: true,
                menuItems: [
                  {
                    text: 'Revoke',
                    onClick: () => {
                      setRevokeDialogOpen(true);
                      handleClose();
                    },
                  },
                  {
                    text: 'Renew',
                    onClick: () => {
                      setRenewDialogOpen(true);
                      handleClose();
                    },
                  },
                  {
                    text: 'Restore',
                    onClick: () => {
                      setRestoreDialogOpen(true);
                      handleClose();
                    },
                  },
                ],
                showEllipsisMenuButton: false,
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
            }}
            // slots={{
            //   toolbar: () => (
            //     <CustomToolbar
            //       loadingState={loading}
            //       showCreateButton={true}
            //       buttonText="Assign License"
            //       singleButtonIcon={faPlus}
            //       onCreateButtonClick={userModalOpen}
            //       RowSelectionModel={rowSelectionModel}
            //       showCustomMenuButton={false}
            //       onTrashButtonClick={() => {
            //         setDialogOpen(true);
            //       }}
            //       showEllipsisButton={true}
            //       menuItems={[
            //         {
            //           text: 'Change Status',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //         {
            //           text: 'Change Start Date',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //         {
            //           text: 'Change End Date',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //       ]}
            //       showEllipsisMenuButton={false}
            //     />
            //   ),
            // }}
            // slotProps={{
            //   columnsPanel: {
            //     sx: {
            //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
            //         {
            //           display: 'none',
            //         },
            //     },
            //   },
            // }}
            onRowSelectionModelChange={(newRowSelectionModel) => {
              {
                newRowSelectionModel.length > 0
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
              }
            }}
          />
        </div>
      </Card>
      <Menu
        id="project-menu"
        anchorEl={anchorProjectBtn}
        open={openProjectBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem onClick={handleClose}>Edit</MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setRevokeDialogOpen(true);
            handleClose();
          }}
        >
          Revoke
        </MenuItem>
      </Menu>
      <Menu
        id="project-menu"
        anchorEl={anchorRevokedBtn}
        open={openRevokedBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem onClick={handleClose}>Edit</MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setRestoreDialogOpen(true);
            handleClose();
          }}
        >
          Restore
        </MenuItem>
      </Menu>
      <Menu
        id="project-menu"
        anchorEl={anchorExpiredBtn}
        open={openExpiredBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem onClick={handleClose}>Edit</MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setRenewDialogOpen(true);
            handleClose();
          }}
        >
          Renew
        </MenuItem>
      </Menu>

      <CustomDrawer
        isOpen={openDrawer}
        onClose={userDrawerClose}
        title={'Licenses'}
        subTitle={'Invite User'}
        drawerWidth={600}
        actionButton={
          <>
            <Button
              onClick={userDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                userDrawerClose(), showSnackbar('success', 'Invite Successfully Sent');
              }}
              variant="contained"
            >
              Send
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh -186px)' }}>
            <Box
              component="form"
              sx={{ flexGrow: 1, height: 'auto' }}
            >
              <Typography
                variant="subtitle1"
                mb={1}
              >
                License
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                mb={1.5}
              >
                Select a license for the team members you are inviting.
              </Typography>
              <Stack
                gap={3}
                mb={3}
              >
                <TextField
                  sx={{ width: '100%', fontWeight: 500, fontSize: 20 }}
                  select
                  label="License"
                  variant="filled"
                >
                  {License.map((option) => (
                    <MenuItem
                      key={option.id}
                      value={option.id}
                    >
                      {option.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              <Stack gap={3}>
                <Stack>
                  <Typography
                    variant="subtitle1"
                    mb={1}
                  >
                    Send Invites
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    mb={1.5}
                  >
                    We will send email invitations to your colleagues. After they accept the
                    invitation, they will have access to Recruiters with permissions based on the
                    role you selected.
                  </Typography>
                  <TextField
                    fullWidth
                    label="Email"
                    placeholder="name@email.com"
                    name="sendInvites"
                    multiline
                    rows={3}
                    sx={{
                      mb: 3,
                    }}
                  />
                </Stack>
                <Stack>
                  <Typography
                    variant="subtitle1"
                    mb={1}
                  >
                    Invitation Message
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    mb={1.5}
                  >
                    Type an invitation message to your colleagues.
                  </Typography>
                  <TextField
                    fullWidth
                    label="Message"
                    placeholder="Type your message here e.g Join enteract.hire and lets hiring together."
                    name="inviteMessage"
                    multiline
                    rows={3}
                    sx={{
                      mb: 3,
                    }}
                  />
                </Stack>
              </Stack>
            </Box>
          </Scrollbar>
        }
      />

      <CustomDrawer
        isOpen={openUser}
        onClose={userModalClose}
        title={'Licenses'}
        subTitle={'Assign License'}
        drawerWidth={600}
        actionButton={
          <>
            <Button
              onClick={userModalClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                userModalClose(), showSnackbar('success', 'License assigned successfully');
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <>
            <Box
              component="form"
              sx={{ flexGrow: 1, height: 'auto' }}
            >
              <Typography
                variant="subtitle1"
                mb={1}
              >
                License
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                mb={1.5}
              >
                Select a license for the user(s)
              </Typography>
              <Stack
                gap={3}
                mb={3}
              >
                <TextField
                  sx={{ width: '100%', fontWeight: 500, fontSize: 20 }}
                  select
                  label="License"
                  variant="filled"
                >
                  {License.map((option) => (
                    <MenuItem
                      key={option.id}
                      value={option.id}
                    >
                      {option.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
              <OutlinedInput
                defaultValue=""
                fullWidth
                placeholder="Search User"
                sx={{
                  mb: 2,
                }}
                startAdornment={
                  <InputAdornment position="start">
                    <SvgIcon>
                      <SearchMdIcon />
                    </SvgIcon>
                  </InputAdornment>
                }
              />
              {isSelectedAssignee.length > 0 && (
                <Scrollbar
                  sx={{
                    width: '100%',
                    height: '100%',
                    '& .simplebar-scrollbar:before': {
                      background: (theme) => theme.palette.neutral[400],
                    },
                  }}
                >
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                    minWidth="100%"
                    maxWidth="fit-content"
                    sx={{
                      height: '70px',
                      marginBottom: '10px',
                      borderBottom: '1px solid #EFEFEF',
                    }}
                  >
                    {isSelectedAssignee.map((assignee, index) => (
                      <div
                        key={index}
                        style={{
                          height: 65,
                          width: 55,
                          minWidth: 55,
                          position: 'relative',
                        }}
                      >
                        <IconButton
                          aria-label="close"
                          onClick={() => handleAssigneeToggle(assignee)}
                          sx={{
                            position: 'absolute',
                            right: 0,
                            top: -2,
                            color: 'white',
                            zIndex: 1,
                            backgroundColor: '#6366F1',
                            height: '7px !important',
                            width: '7px !important',
                            border: 'solid 2px white',
                            '&:hover': {
                              backgroundColor: 'white',
                              color: '#6366F1',
                            },
                          }}
                        >
                          <CloseIcon sx={{ height: 13, width: 13 }} />
                        </IconButton>
                        <div
                          style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <Avatar {...stringAvatar(assignee as string)} />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: 12, textAlign: 'center' }}
                          >
                            {(assignee as string).split(' ')[0]}
                          </Typography>
                        </div>
                      </div>
                    ))}
                  </Stack>
                </Scrollbar>
              )}
            </Box>
            <Box>
              <Scrollbar
                sx={{
                  maxHeight:
                    isSelectedAssignee.length > 0 ? 'calc(100vh - 416px)' : 'calc(100vh - 336px)',
                  '& .simplebar-content': {
                    height: '100%',
                  },
                  '& .simplebar-scrollbar:before': {
                    background: (theme) => theme.palette.neutral[400],
                  },
                }}
              >
                <List sx={{ pt: 0 }}>
                  <Stack
                    pr={0.5}
                    pl={1.5}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    flexGrow={1}
                    sx={{ borderRadius: '10px' }}
                  >
                    <Typography variant="subtitle2">
                      {selectAll
                        ? `${totalUsersCount} Users Selected`
                        : selectedUsersCount === 0
                        ? `${totalUsersCount} Users`
                        : `${selectedUsersCount} of ${totalUsersCount} Users Selected`}
                    </Typography>
                    <Checkbox
                      size="small"
                      checked={selectAll}
                      onChange={handleSelectAll}
                    />
                  </Stack>
                  <Divider />
                  {yourAssigneesArray.map((assignee) => (
                    <ListItem
                      key={assignee.id}
                      divider
                      sx={{ py: 0.5, px: 0.5 }}
                    >
                      <ListItemAvatar>
                        <Avatar {...stringAvatar(assignee.name)} />
                      </ListItemAvatar>
                      <ListItemText
                        disableTypography
                        primary={
                          <Link
                            color="text.primary"
                            noWrap
                            underline="none"
                            variant="subtitle2"
                          >
                            {assignee.name}
                            <Chip
                              sx={{
                                width: 'auto',
                                ml: 2,
                                height: '24px',
                              }}
                              label={assignee.role}
                            />
                          </Link>
                        }
                      />
                      <Checkbox
                        size="small"
                        checked={isSelectedAssignee.includes(assignee.name)}
                        onChange={() => {
                          handleAssigneeToggle(assignee.name);
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Scrollbar>
            </Box>
          </>
        }
      />

      <CustomDialog
        isOpen={isRevokeDialogOpen}
        onClose={handleDialogClose}
        icon={faBan}
        iconBackgroundColor="error.main"
        title={isRowLevelAction ? 'Revoke License' : 'Revoke License(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to revoke the license for this user?'
                  : 'Are you sure you want to disable the selected user(s)?'}
              </Typography>
              <Typography variant="body2">
                <strong>Note:</strong>{' '}
                {isRowLevelAction
                  ? ' Only the license(s) for the users in ‘Active’ status can be revoked. Revoking a license will immediately disable access for the users associated with the license and have a system-wide impact.'
                  : ' Revoking a license will immediately disable access for the user associated with the license and have a system-wide impact.'}
              </Typography>
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setRevokeDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'License revoked successfully' : 'License(s) revoked successfully'
          );
          setRevokeDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
      <CustomDialog
        isOpen={isRestoreDialogOpen}
        onClose={handleDialogClose}
        icon={faArrowsRotate}
        iconBackgroundColor="info.main"
        title={isRowLevelAction ? 'Restore License' : 'Restore License(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to restore the license of the selected user?'
                  : 'Are you sure you want to restore the license(s) for the selected user(s)?'}
              </Typography>
              {!isRowLevelAction && (
                <Typography variant="body2">
                  <strong>Note:</strong>{' '}
                  {
                    ' Only the license(s) for the users in ‘Revoked’ status can be restored. Restoring licenses will extend access to the users associated with the license.'
                  }
                </Typography>
              )}
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setRestoreDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'License restored successfully' : 'License(s) restored successfully'
          );
          setRestoreDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
      <CustomDialog
        isOpen={isRenewDialogOpen}
        onClose={handleDialogClose}
        icon={faFileCertificate}
        iconBackgroundColor="success.main"
        title={isRowLevelAction ? 'Renew License' : 'Renew License(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to renew the license for this user?'
                  : 'Are you sure you want to renew the license(s) for the selected user(s)?'}
              </Typography>
              <Typography variant="body2">
                <strong>Note:</strong>{' '}
                {isRowLevelAction
                  ? ' Note: Renewing a license will extend access to the user associated with the license.'
                  : ' Only the license(s) for the users in ‘Expired’ status can be renewed. Renewing licenses will extend access to the users associated with the license.'}
              </Typography>
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setRenewDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'License renewed successfully' : 'License(s) renewed successfully'
          );
          setRenewDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete License ?'}
        content={'Are you sure you want to delete these License(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'License deleted successfully');
          setDialogOpen(false);
        }}
      />
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        handleDateChange={handleDateChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};

export default Page;
