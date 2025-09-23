'use client';

import {
    Avatar,
    Badge,
    Box,
    Button,
    Card,
    Chip,

    IconButton,
    Menu,
    MenuItem,
    Stack,
    TextField,
    Skeleton,
    Tooltip,
    styled,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import React, {ElementRef, useCallback, useMemo, useState, useEffect, useRef} from 'react';
import {alpha} from '@mui/system/colorManipulator';
import {
    GridColDef,

    GridDensity,
} from '@mui/x-data-grid-pro';
import Grid from '@mui/material/Unstable_Grid2';

import {Scrollbar} from 'src/components/scrollbar';
import {useUI} from 'src/lib/hooks/use-ui';
import {SeverityPill} from 'src/components/severity-pill';
import {paths} from 'src/paths';
import Link from 'next/link';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
    faEllipsisStrokeVertical,
    faArrowsRotate,
    faUsersSlash,
    faUserSlash,
    faTrash,
    faDownload,
} from '@fortawesome/pro-light-svg-icons';
import {faUsers, faUser, faPlus} from '@fortawesome/pro-light-svg-icons';
import MuiAccordion, {AccordionProps} from '@mui/material/Accordion';
import MuiAccordionSummary, {AccordionSummaryProps} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import {useRouter} from 'src/lib/hooks/use-router';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import type {Theme} from '@mui/material/styles/createTheme';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {CustomToolbar} from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {dataGridStylesListView} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
    StyledDataGrid,
    CustomNoResultOverlay,
    CustomNoRowsOverlay,
    convertHexToRGBA,
    formatCustomCompleteDate,
    formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';

import {Roles} from 'src/providers/auth/jwt/auth-context';
import {useAuth} from 'src/lib/hooks/use-auth';
import {getDynamicData} from 'src/lib/utils/get-dynamic-data';
import {CustomWidgetCard} from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import AdvancedFiltersPanel, {
    AdvancedFiltersPanelRef,
    FilterCategoryMapping,
    QuickFilterType,
    filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import {userApi} from '@/app/api/Users';
import {UserGroupPermissionGuard} from 'src/components/guards/admin-permission-guard';
import {FilterResponseDTO} from "@/types/fiter-shared";
import {UserGridDTO, UserGridResponseDTO} from "@/types/user";
import dayjs from "dayjs";
import {GridRenderCellParams} from "@mui/x-data-grid-premium";

const Role = [
    {
        id: 0,
        name: 'Field Operations Manager',
    },
    {
        id: 1,
        name: 'Field Operations Engineer',
    },
    {
        id: 2,
        name: 'Implementation Manager',
    },
    {
        id: 3,
        name: 'Logistics Coordinator',
    },
    {
        id: 4,
        name: 'Inventory Control Manager',
    },
    {
        id: 5,
        name: 'Construction Vendor',
    },
    {
        id: 6,
        name: 'Supply Chain Manager',
    },
    {
        id: 7,
        name: 'Location Manager',
    },
    {
        id: 8,
        name: 'System Admin',
    },
    {
        id: 9,
        name: 'CEO',
    },
    {
        id: 10,
        name: 'COO',
    },
    {
        id: 11,
        name: 'Project Manager',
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

const rows = [
    {
        index: 0,
        name: 'Olivia Thomas',
        id: 'NTC1000',
        supervisor: 'Max Harris',
        role: 'Project Manager',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 22, 2024 | 10:41 AM',
    },
    {
        index: 1,
        name: 'David Taylor',
        id: 'NTC1001',
        supervisor: 'Max Harris',
        role: 'Project Manager',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 24, 2024 | 10:30 AM',
    },
    {
        index: 2,
        name: 'Eva Wilson',
        id: 'NTC1002',
        supervisor: 'Simon Moore',
        role: 'Project Manager',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 18, 2024 | 11:41 AM',
    },
    {
        index: 3,
        name: 'Simon Moore',
        id: 'NTC1003',
        supervisor: 'Max Harris',
        role: 'Location Manager',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 22, 2024 | 09:41 AM',
    },
    {
        index: 4,
        name: 'Zoe Jackson',
        id: 'NTC1004',
        supervisor: 'Olivia Thomas',
        role: 'Project Manager',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 18, 2024 | 10:41 AM',
    },
    {
        index: 5,
        name: 'Nick Garcia',
        id: 'NTC1005',
        supervisor: 'Sara Miller',
        role: 'Field Operations Engineer',
        license: 'Standard',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 19, 2023 | 01:48 PM',
    },
    {
        index: 6,
        name: 'Sara Miller',
        id: 'NTC1006',
        supervisor: 'Eva Wilson',
        role: 'System Admin',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 07, 2024 | 10:45 AM',
    },
    {
        index: 7,
        name: 'Jamie Anderson',
        id: 'NTC1007',
        supervisor: 'Olivia Thomas',
        role: 'Field Operations Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 11, 2024 | 1:41 PM',
    },
    {
        index: 8,
        name: 'Max Harris',
        id: 'NTC1008',
        supervisor: 'Eva Wilson',
        role: 'System Admin',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 12, 2024 | 3:41 PM',
    },
    {
        index: 9,
        name: 'Amy Clark',
        id: 'NTC1009',
        supervisor: 'Max Harris',
        role: 'Field Operations Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 21, 2024 | 10:41 AM',
    },
    {
        index: 10,
        name: 'Isaac Daniel',
        id: 'NTC1010',
        supervisor: 'Olivia Thomas',
        role: 'Field Operations Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 11, 2024 | 11:41 AM',
    },
    {
        index: 11,
        name: 'Wallace Hinnant',
        id: 'NTC1011',
        supervisor: 'Sara Miller',
        role: 'Project Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Disabled',
        statusColor: '#F20303',
        statusBgOpacity: 0.2,
        login: 'October 26, 2023 | 09:50 PM',
    },
    {
        index: 12,
        name: 'Mark Cooper',
        id: 'NTC1012',
        supervisor: 'Simon Moore',
        role: 'Field Operations Engineer',
        license: 'Standard',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 22, 2024 | 09:41 AM',
    },
    {
        index: 13,
        name: 'Sophia Bailey',
        id: 'NTC1013',
        supervisor: 'Zoe Jackson',
        role: 'Field Operations Engineer',
        license: 'Standard',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 22, 2024 | 10:41 AM',
    },
    {
        index: 14,
        name: 'Ethan Foster',
        id: 'IB20125',
        supervisor: 'Simon Moore',
        role: 'Construction Vendor',
        license: 'Standard',
        organization: 'InfraBuild Solutions',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 24, 2024 | 10:30 AM',
    },
    {
        index: 15,
        name: 'Grace Russell',
        id: 'NTC1015',
        supervisor: 'Olivia Thomas',
        role: 'Project Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 18, 2024 | 11:41 AM',
    },
    {
        index: 16,
        name: 'James Brooks',
        id: 'NTC1016',
        supervisor: 'Max Harris',
        role: 'Project Manager',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 22, 2024 | 09:41 AM',
    },
    {
        index: 17,
        name: 'Chloe Murphy',
        id: 'NTC1017',
        supervisor: 'Sara Miller',
        role: 'Location Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 08, 2024 | 10:41 AM',
    },
    {
        index: 18,
        name: 'Alice Spencer',
        id: 'NTC1018',
        supervisor: 'Zoe Jackson',
        role: 'Location Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Disabled',
        statusColor: '#F20303',
        statusBgOpacity: 0.2,
        login: 'October 19, 2023 | 01:48 PM',
    },
    {
        index: 19,
        name: 'Calvin Armstrong',
        id: 'IB20118',
        supervisor: 'Simon Moore',
        role: 'Construction Vendor',
        license: 'Standard',
        organization: 'InfraBuild Solutions',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 17, 2024 | 10:45 AM',
    },
    {
        index: 20,
        name: 'Nora Kennedy',
        id: 'NTC1020',
        supervisor: 'Olivia Thomas',
        role: 'Project Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 15, 2024 | 1:41 PM',
    },
    {
        index: 21,
        name: 'Shane Butler',
        id: 'NTC1021',
        supervisor: 'David Taylor',
        role: 'Supply Chain Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 18, 2024 | 3:41 PM',
    },
    {
        index: 22,
        name: 'Ross Pearson',
        id: 'NTC1022',
        supervisor: 'Max Harris',
        role: 'Supply Chain Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 25, 2024 | 10:41 AM',
    },
    {
        index: 23,
        name: 'Matthew Pattison',
        id: 'NTC1023',
        supervisor: 'Eva Wilson',
        role: 'Inventory Control Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 11, 2024 | 11:41 AM',
    },
    {
        index: 24,
        name: 'Jason Stewart',
        id: 'NTC1024',
        supervisor: 'Olivia Thomas',
        role: 'Inventory Control Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Disabled',
        statusColor: '#F20303',
        statusBgOpacity: 0.2,
        login: 'July 12, 2024 | 05:45 PM',
    },
    {
        index: 25,
        name: 'Laura Phillips',
        id: 'NTC1025',
        supervisor: 'Simon Moore',
        role: 'Field Operations Engineer',
        license: 'Standard',
        organization: 'Netcom',
        status: 'Disabled',
        statusColor: '#F20303',
        statusBgOpacity: 0.2,
        login: 'June 12, 2024 | 02:24 PM',
    },
    {
        index: 26,
        name: 'Aaron Johnson',
        id: 'NTC1026',
        supervisor: 'Zoe Jackson',
        role: 'Supply Chain Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 12, 2024 | 09:41 AM',
    },
    {
        index: 27,
        name: 'Victoria Reed',
        id: 'NTC1027',
        supervisor: 'Eva Wilson',
        role: 'Field Operations Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 14, 2024 | 10:41 AM',
    },
    {
        index: 28,
        name: 'Derek Adams',
        id: 'NTC1028',
        supervisor: 'Sara Miller',
        role: 'Supply Chain Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 18, 2024 | 10:30 AM',
    },
    {
        index: 29,
        name: 'Daniel Martinez',
        id: 'LLC1029',
        supervisor: 'David Taylor',
        role: 'SAQ Vendor',
        license: 'Standard',
        organization: 'LandLease Consultants',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 20, 2024 | 11:41 AM',
    },
    {
        index: 30,
        name: 'Natalie Evans',
        id: 'NTC1030',
        supervisor: 'Zoe Jackson',
        role: 'Field Operations Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 12, 2024 | 09:41 AM',
    },
    {
        index: 31,
        name: 'Brandon Parker',
        id: 'SSP1031',
        supervisor: 'Max Harris',
        role: 'SAQ Vendor',
        license: 'Standard',
        organization: 'SignalSite Partners',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 18, 2024 | 10:41 AM',
    },
    {
        index: 32,
        name: 'Megan Turner',
        id: 'NTC1032',
        supervisor: 'David Taylor',
        role: 'Field Operations Engineer',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 20, 2023 | 01:48 PM',
    },
    {
        index: 33,
        name: 'Eric White',
        id: 'NTC1033',
        supervisor: 'Max Harris',
        role: 'Field Operations Engineer',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 11, 2024 | 10:45 AM',
    },
    {
        index: 34,
        name: 'Rachel Lewis',
        id: 'SSP1034',
        supervisor: 'Simon Moore',
        role: 'SAQ Vendor',
        license: 'Standard',
        organization: 'SignalSite Partners',
        status: 'Pending Activation',
        statusColor: '#B54708',
        statusBgOpacity: 0.2,
        login: '-',
    },
    {
        index: 35,
        name: 'Gregory Collins',
        id: 'NTC1035',
        supervisor: '',
        role: 'CEO',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 27, 2024 | 1:41 PM',
    },
    {
        index: 36,
        name: 'Diana Hughes',
        id: 'NTC1036',
        supervisor: 'David Taylor',
        role: 'Project Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 25, 2024 | 10:41 AM',
    },
    {
        index: 37,
        name: 'Peter Roberts',
        id: 'NTC1037',
        supervisor: 'Max Harris',
        role: 'System Admin',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 15, 2024 | 11:41 AM',
    },
    {
        index: 38,
        name: 'Karen Green',
        id: 'NTC1038',
        supervisor: 'Zoe Jackson',
        role: 'Logistics Coordinator',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'October 12, 2024 | 09:41 AM',
    },
    {
        index: 39,
        name: 'Charles King',
        id: 'LLC1039',
        supervisor: 'Max Harris',
        role: 'SAQ Vendor',
        license: 'Standard',
        organization: 'LandLease Consultants',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 18, 2024 | 10:41 AM',
    },
    {
        index: 40,
        name: 'Jessica Wright',
        id: 'NTC1040',
        supervisor: 'Zoe Jackson',
        role: 'Field Operations Engineer',
        license: 'Standard',
        organization: 'Netcom',
        status: 'Pending Activation',
        statusColor: '#B54708',
        statusBgOpacity: 0.2,
        login: '-',
    },
    {
        index: 41,
        name: 'Benjamin Scott',
        id: 'NTC1041',
        supervisor: 'Olivia Thomas',
        role: 'Field Operations Engineer',
        license: 'Standard',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 18, 2024 | 3:41 PM',
    },
    {
        index: 42,
        name: 'Katherine Young',
        id: 'NTC1042',
        supervisor: '',
        role: 'COO',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 25, 2024 | 10:41 AM',
    },
    {
        index: 43,
        name: 'Andrew Lee',
        id: 'NTC1043',
        supervisor: 'Max Harris',
        role: 'Logistics Coordinator',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 18, 2024 | 3:41 PM',
    },
    {
        index: 44,
        name: 'Kimberly Hall',
        id: 'NTC1044',
        supervisor: 'Sara Miller',
        role: 'Field Operations Engineer',
        license: 'Standard',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 25, 2024 | 10:41 AM',
    },
    {
        index: 45,
        name: 'Justin Baker',
        id: 'NTC1045',
        supervisor: 'Zoe Jackson',
        role: 'Location Manager',
        license: 'Enterprise',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'August 15, 2024 | 11:41 AM',
    },
    {
        index: 46,
        name: 'Elizabeth Perez',
        id: 'IB20119',
        supervisor: 'Zoe Jackson',
        role: 'Construction Vendor',
        license: 'Standard',
        organization: 'InfraBuild Solutions',
        status: 'Pending Activation',
        statusColor: '#B54708',
        statusBgOpacity: 0.2,
        login: '-',
    },
    {
        index: 47,
        name: 'Anthony Rivera',
        id: 'IB20120',
        supervisor: 'Eva Wilson',
        role: 'Construction Vendor',
        license: 'Standard',
        organization: 'InfraBuild Solutions',
        status: 'Pending Activation',
        statusColor: '#B54708',
        statusBgOpacity: 0.2,
        login: '-',
    },
    {
        index: 48,
        name: 'Stephanie Cox',
        id: 'NTC1048',
        supervisor: 'Zoe Jackson',
        role: 'Location Manager',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Disabled',
        statusColor: '#F20303',
        statusBgOpacity: 0.2,
        login: 'June 08, 2024 | 10:11 AM',
    },
    {
        index: 49,
        name: 'Christopher Walker',
        id: 'NTC1049',
        supervisor: 'Sara Miller',
        role: 'Logistics Coordinator',
        license: 'Premium',
        organization: 'Netcom',
        status: 'Active',
        statusColor: '#15B79E',
        statusBgOpacity: 0.2,
        login: 'September 07, 2024 | 10:45 AM',
    },
];

type AppliedFilters = {
    supervisor: string[];
    role: string[];
    license: string[];
    organization: string[];
    status: string[];
    lastLogin: Date | null;
};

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
))(() => ({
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
))(({theme}) => ({}));

const AccordionDetails = styled(MuiAccordionDetails)(({theme}) => ({
    padding: theme.spacing(2),
    // borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

const Page = () => {
        const router = useRouter();
        const loading = useLoadingDelay(1000);
        const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
        const {showSnackbar} = useUI();
        const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
        const [isRestoreDialogOpen, setRestoreDialogOpen] = React.useState(false);
        const [isDisableDialogOpen, setDisableDialogOpen] = React.useState(false);
        const [Filteropen, setFilteropen] = useState<boolean>(false);

        const [paginationModel, setPaginationModel] = React.useState({
            page: 0,
            pageSize: 100,
        });


        const [allUsersList, setAllUsersList] = useState<UserGridDTO[]>([]);
        const [rowCount, setRowCount] = useState(0);

        const [isDataLoading, setIsDataLoading] = useState<boolean>(false);

        const [openDrawer, setOpenDrawer] = React.useState(false);
        const [expanded, setExpanded] = React.useState<string | false>(false);
        const {role} = useAuth();
        const isManager = useMemo(() => role === Roles.MANAGER, [role]);

        const [isRowLevelAction, setRowLevelAction] = React.useState<boolean>(false);

        const storedGridDensity = (localStorage.getItem('gridDensity') || 'comfortable').toLowerCase(); // Default to 'standard' if null
        const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

        const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
        const [isFilterActive, setFilterActive] = React.useState(true);

        const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
        const showPagination = true; // Determine if pagination should be shown

        interface StyledBadgeProps {
            bgColor?: string;
        }

        const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
        const [isDocktToLeft, setIsDocktToLeft] = useState(false);
        const [supervisor, setSupervisor] = useState<filterHeaderType[]>([]);
        const [roles, setRoles] = useState<filterHeaderType[]>([]);
        const [license, setLicense] = useState<filterHeaderType[]>([]);
        const [organization, setOrganization] = useState<filterHeaderType[]>([]);
        const [status, setStatus] = useState<filterHeaderType[]>([]);

        const [dateFilters, setDateFilters] = useState<{
            [key: string]: Date | [Date | null, Date | null] | null;
        }>({
            'Last Login': null,
        });

        const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
            [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
        }>({
            'Role': [], // Initially empty
            Supervisor: [],
        });

        const [initialSupervisor, setInitialSupervisor] = useState<filterHeaderType[]>([]);
        const [initialRoles, setInitialRoles] = useState<filterHeaderType[]>([]);
        const [initialLicense, setInitialLicense] = useState<filterHeaderType[]>([]);
        const [initialOrganization, setInitialOrganization] = useState<filterHeaderType[]>([]);
        const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);

        const [appliedFilters, setAppliedFilters] = useState({
            supervisor: [],
            role: [],
            license: [],
            organization: [],
            status: [],
            lastLogin: null,
        });

        // Search functionality state
        const [searchQuery, setSearchQuery] = useState<string>('');
        const [enableRealTimeSearch, setEnableRealTimeSearch] = useState<boolean>(false);

        // This function updates the specific date filter in the state
        const handleDateChange =
            (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
                setDateFilters((prevFilters) => ({
                    ...prevFilters,
                    [categoryName]: date, // Update the date or date range in the filters
                }));
            };
        const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
            setSelectedDropdownValue((prevValues) => ({
                ...prevValues,
                [categoryName]: newValue, // Update the selectedValue for the specific category
            }));
        };

        // Search handler function
        const handleSearchSubmit = (searchValue: string) => {
            console.log('Search submitted:', searchValue);
            setSearchQuery(searchValue);
            
            // Reset pagination to first page when searching
            setPaginationModel(prev => ({
                ...prev,
                page: 0
            }));
            
            // Trigger data reload with search query
            // The search will be handled in the loadGridData function
        };

        // Function to toggle search mode
        const toggleSearchMode = () => {
            setEnableRealTimeSearch(prev => !prev);
            // Clear search when switching modes
            setSearchQuery('');
        };
        // Mapping column header names to corresponding data and state setters
        // const categoryMapping: { [key: string]: FilterCategoryMapping } = {
        //     Supervisor: {
        //         name: 'Supervisor',
        //         items: supervisor,
        //         onChange: setSupervisor,
        //         selectedDropdownValue: selectedDropdownValue['Supervisor'], // Use selectedValues state
        //         setSelectedDropdownValue: handleDropdownValueChange('Supervisor'), // Use the generic handler
        //         isExpanded: true,
        //         fieldType: 'dropdown', // Add field type
        //     },
        //     Role: {
        //         name: 'Role',
        //         items: roles,
        //         onChange: setRoles,
        //         isExpanded: true,
        //         selectedDropdownValue: selectedDropdownValue['Role'], // Use selectedValues state
        //         setSelectedDropdownValue: handleDropdownValueChange('Role'), // Use the generic handler
        //         fieldType: 'dropdown',
        //     },
        //     License: {
        //         name: 'license',
        //         items: license,
        //         onChange: setLicense,
        //         isExpanded: true,
        //         fieldType: 'text',
        //     },
        //     Organization: {
        //         name: 'Organization',
        //         items: organization,
        //         onChange: setOrganization,
        //         isExpanded: true,
        //         fieldType: 'text',
        //     },
        //     Status: {
        //         name: 'Status',
        //         items: status,
        //         onChange: setStatus,
        //         isExpanded: true,
        //         fieldType: 'text',
        //     },
        //     'Last Login': {
        //         name: 'Last Login',
        //         value: dateFilters['Last Login'], // Use dateFilters for this field
        //         onChange: handleDateChange('Last Login'), // Use generic date change handler
        //         fieldType: 'dateTime', // Date field
        //     },
        // };

        // Memoize customFilteredRows to avoid unnecessary recalculations
        // const customFilteredRows = useMemo(() => {
        //
        //     return allUsersList.filter((row) => {
        //         let matches = true;
        //
        //         if (appliedFilters?.supervisor?.length > 0) {
        //             matches =
        //                 matches && appliedFilters.supervisor?.some((supervisor) => row.supervisor === supervisor);
        //         }
        //
        //         if (appliedFilters?.role?.length > 0) {
        //             matches = matches && appliedFilters.role?.some((roles) => row.role === roles);
        //         }
        //
        //         if (appliedFilters?.license?.length > 0) {
        //             matches = matches && appliedFilters.license?.some((license) => row.license === license);
        //         }
        //
        //         if (appliedFilters?.organization?.length > 0) {
        //             matches =
        //                 matches &&
        //                 appliedFilters.organization?.some((organization) => row.organization === organization);
        //         }
        //
        //         if (appliedFilters?.status?.length > 0) {
        //             matches = matches && appliedFilters.status?.some((status) => row.status === status);
        //         }
        //
        //         if (appliedFilters?.lastLogin) {
        //             const rowDate = row?.login;
        //             // Split the rowDate into date and time parts
        //             const [datePart, timePart] = rowDate.split('|').map((part) => part.trim());
        //
        //             const timeString = String(timePart); // Ensure it's a string
        //
        //             // If you need the time in 24-hour format
        //             const time24 = formatCustomTime(timeString, 'HH:mm'); // Assuming formatCustomTime handles the conversion to 24-hour format      
        //             // Convert time24 into hours and minutes
        //             const [hours, minutes] = time24.split(':').map(Number); // Extract hours and minutes as numbers
        //
        //             // Create a Date object for the row's date
        //             const combinedRowDateTime = new Date(datePart); // Use the datePart as base
        //             combinedRowDateTime.setHours(hours, minutes, 0, 0); // Set hours, minutes, and seconds
        //
        //             // Parse the selected date and time from filters
        //             const selectedDateTime = new Date(appliedFilters?.lastLogin);
        //
        //             // if (!isNaN(combinedRowDateTime.getTime()) && !isNaN(selectedDateTime.getTime())) {
        //             if (!isNaN(selectedDateTime.getTime())) {
        //                 // Compare the date and time parts
        //                 matches = matches &&
        //                     combinedRowDateTime.getFullYear() === selectedDateTime.getFullYear() &&
        //                     combinedRowDateTime.getMonth() === selectedDateTime.getMonth() &&
        //                     combinedRowDateTime.getDate() === selectedDateTime.getDate() &&
        //                     combinedRowDateTime.getHours() === selectedDateTime.getHours() &&
        //                     combinedRowDateTime.getMinutes() === selectedDateTime.getMinutes();
        //
        //
        //             } else {
        //                 console.error('Invalid DateTime:', {
        //                     selectedDateTime: appliedFilters?.lastLogin,
        //                 });
        //             }
        //         }
        //         return matches;
        //     });
        // }, [appliedFilters]);

        const handleDialogClose = () => {
            setDeleteDialogOpen(false);
            setRestoreDialogOpen(false);
            setDisableDialogOpen(false);
            setTimeout(() => {
                setRowLevelAction(false);
            }, 1000);
        };

        const resetFilters = () => {
            console.log('reset filters');
            setAppliedFilters({
                supervisor: [],
                role: [],
                license: [],
                organization: [],
                status: [],
                lastLogin: null,
            });
            setSupervisor(initialSupervisor);
            setRoles(initialRoles);
            setLicense(initialLicense);
            setOrganization(initialOrganization);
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

        // Export functionality
        const handleExport = async () => {
            try {
                await userApi.logUserExport('CSV');
            } catch (error) {
                console.error('Error logging export or downloading file:', error);
            }
        };

        const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
        const [selectedRowIds, setSelectedRowIds] = React.useState<string[]>([]);

        const [anchorActiveBtn, setAnchorActiveBtn] = React.useState<null | HTMLElement>(null);
        const openActiveBtn = Boolean(anchorActiveBtn);

        const [anchorDisabledBtn, setAnchorDisabledBtn] = React.useState<null | HTMLElement>(null);
        const openDisabledBtn = Boolean(anchorDisabledBtn);

        const [anchorPendingBtn, setAnchorPendingBtn] = React.useState<null | HTMLElement>(null);
        const openPendingBtn = Boolean(anchorPendingBtn);

        const handleActiveBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
            setAnchorActiveBtn(event.currentTarget);
            const currentRow = document.querySelector('[data-id="' + rowId + '"]');
            setTimeout(() => {
                if (currentRow) {
                    currentRow.classList.add('Mui-hovered');
                }
            }, 0);
        };
        const handleDisabledBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
            setAnchorDisabledBtn(event.currentTarget);
            const currentRow = document.querySelector('[data-id="' + rowId + '"]');
            setTimeout(() => {
                if (currentRow) {
                    currentRow.classList.add('Mui-hovered');
                }
            }, 0);
        };
        const handlePendingBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
            setAnchorPendingBtn(event.currentTarget);
            const currentRow = document.querySelector('[data-id="' + rowId + '"]');
            setTimeout(() => {
                if (currentRow) {
                    currentRow.classList.add('Mui-hovered');
                }
            }, 0);
        };

        const handleClose = () => {
            setAnchorActiveBtn(null);
            setAnchorDisabledBtn(null);
            setAnchorPendingBtn(null);
            const hoveredRow = document.querySelectorAll('.Mui-hovered');
            hoveredRow.forEach((row) => {
                row.classList.remove('Mui-hovered');
            });
        };

        const StyledBadge = styled(Badge)<StyledBadgeProps>(({theme, bgColor}) => ({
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

        const userDrawerOpen = () => {
            setOpenDrawer(true);
        };
        const userDrawerClose = () => {
            setOpenDrawer(false);
        };


        // const managerColumns: GridColDef[] = [
        //     {
        //         field: 'name',
        //         headerName: 'Name',
        //         minWidth: 150,
        //         flex: 0.2,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             NAME
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton
        //                         animation="wave"
        //                         variant="rounded"
        //                         width={150}
        //                     />
        //                 ) : (
        //                     <Tooltip title={params.value}>
        //                         <Box
        //                             sx={{
        //                                 '& a': {
        //                                     color: 'text.primary',
        //                                     textDecoration: 'none',
        //                                     fontWeight: '500',
        //                                     '&:hover': {
        //                                         textDecoration: 'underline',
        //                                     },
        //                                 },
        //                             }}
        //                         >
        //                             {/*<Link href={paths.dashboard.users.userDetails.index}>{params.value}</Link>*/}
        //                             <span>{{params.row.}}</span>
        //                         </Box>
        //                     </Tooltip>
        //                 )}
        //             </>
        //         ),
        //     },
        //     {
        //         field: 'id',
        //         headerName: 'Employee ID',
        //         editable: false,
        //         minWidth: 100,
        //         flex: 0.2,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={170}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             EMPLOYEE ID
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton
        //                         animation="wave"
        //                         variant="rounded"
        //                         width={150}
        //                     />
        //                 ) : (
        //                     <Tooltip title={params.value}>
        //                         <span className="table-cell-trucate">{params.value}</span>
        //                     </Tooltip>
        //                 )}
        //             </>
        //         ),
        //     },
        //     {
        //         field: 'supervisor',
        //         headerName: 'Supervisor',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 140,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             SUPERVISOR
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
        //     },
        //     {
        //         field: 'role',
        //         headerName: 'Role',
        //         sortable: false,
        //         minWidth: 90,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             ROLE
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
        //     },
        //     {
        //         field: 'license',
        //         headerName: 'License',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 100,
        //         flex: 0.2,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             LICENSE
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
        //     },
        //     {
        //         field: 'organization',
        //         headerName: 'Organization',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 140,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             ORGANIZATION
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
        //     },
        //     {
        //         field: 'status',
        //         headerName: 'Status',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 160,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             STATUS
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton width={130}/>
        //                 ) : (
        //                     <SeverityPill
        //                         sx={(theme) => ({
        //                             color: params.row.statusColor,
        //                             backgroundColor:
        //                                 theme.palette.mode === 'dark'
        //                                     ? 'transparent'
        //                                     : alpha(params.row.statusColor, params.row.statusBgOpacity),
        //                             borderColor: params.row.statusColor,
        //                             borderStyle: 'solid',
        //                             borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
        //                         })}
        //                     >
        //                         {params.value}
        //                     </SeverityPill>
        //                 )}
        //             </>
        //         ),
        //     },
        //     {
        //         field: 'login',
        //         headerName: 'Last Login',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 160,
        //         flex: 0.4,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             LAST LOGIN
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton width={130}/>
        //                 ) : (
        //                     <Tooltip title={params.value}>
        //                         <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{params.value}</span>
        //                     </Tooltip>
        //                 )}
        //             </>
        //         ),
        //     },
        //     {
        //         field: 'Actions',
        //         filterable: false,
        //         headerName: '',
        //         hideable: false,
        //         type: 'string',
        //         editable: false,
        //         disableColumnMenu: true,
        //         sortable: false,
        //         minWidth: 60,
        //         flex: 0.1,
        //         align: 'center',
        //         cellClassName: 'option-cell',
        //         display: 'flex',
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton
        //                         width={30}
        //                         height={30}
        //                         animation="wave"
        //                         variant="rounded"
        //                     />
        //                 ) : (
        //                     <IconButton
        //                         aria-label="project-menu"
        //                         sx={{width: '34px'}}
        //                         onClick={(e) => {
        //                             if (params.row.status === 'Active') {
        //                                 handleActiveBtn(e, params.row.index);
        //                             } else if (params.row.status === 'Disabled') {
        //                                 handleDisabledBtn(e, params.row.index);
        //                             } else if (params.row.status === 'Pending Activation') {
        //                                 handlePendingBtn(e, params.row.index);
        //                             }
        //                         }}
        //                     >
        //                         <FontAwesomeIcon
        //                             icon={faEllipsisStrokeVertical}
        //                             fontSize="18px"
        //                         />
        //                     </IconButton>
        //                 )}
        //             </>
        //         ),
        //     },
        // ];

        // const technicianColumns: GridColDef[] = [
        //     {
        //         field: 'name',
        //         headerName: 'Name',
        //         minWidth: 150,
        //         flex: 0.2,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={170}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             NAME
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton
        //                         animation="wave"
        //                         variant="rounded"
        //                         width={130}
        //                     />
        //                 ) : (
        //                     <Tooltip title={params.value}>
        //                         <Box
        //                             sx={{
        //                                 '& a': {
        //                                     color: 'text.primary',
        //                                     textDecoration: 'none',
        //                                     fontWeight: '500',
        //                                     '&:hover': {
        //                                         textDecoration: 'underline',
        //                                     },
        //                                 },
        //                             }}
        //                         >
        //                             <Link href={paths.dashboard.users.userDetails.index}>{params.value}</Link>
        //                         </Box>
        //                     </Tooltip>
        //                 )}
        //             </>
        //         ),
        //     },
        //     {
        //         field: 'supervisor',
        //         headerName: 'Supervisor',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 140,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             SUPERVISOR
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
        //     },
        //     {
        //         field: 'role',
        //         headerName: 'Role',
        //         sortable: false,
        //         minWidth: 90,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             ROLE
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
        //     },
        //     {
        //         field: 'organization',
        //         headerName: 'Organization',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 140,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             ORGANIZATION
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => <>{loading ? <Skeleton width={130}/> : params.value}</>,
        //     },
        //     {
        //         field: 'status',
        //         headerName: 'Status',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 160,
        //         flex: 0.3,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             STATUS
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton width={130}/>
        //                 ) : (
        //                     <SeverityPill
        //                         sx={(theme) => ({
        //                             color: params.row.statusColor,
        //                             backgroundColor:
        //                                 theme.palette.mode === 'dark'
        //                                     ? 'transparent'
        //                                     : alpha(params.row.statusColor, params.row.statusBgOpacity),
        //                             borderColor: params.row.statusColor,
        //                             borderStyle: 'solid',
        //                             borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
        //                         })}
        //                     >
        //                         {params.value}
        //                     </SeverityPill>
        //                 )}
        //             </>
        //         ),
        //     },
        //     {
        //         field: 'login',
        //         headerName: 'Last Login',
        //         type: 'string',
        //         editable: false,
        //         minWidth: 160,
        //         flex: 0.4,
        //         display: 'flex',
        //         renderHeader: () => {
        //             return (
        //                 <>
        //                     {loading ? (
        //                         <Skeleton
        //                             animation="wave"
        //                             variant="rounded"
        //                             width={150}
        //                         />
        //                     ) : (
        //                         <Typography
        //                             variant="subtitle2"
        //                             fontWeight={600}
        //                         >
        //                             LAST LOGIN
        //                         </Typography>
        //                     )}
        //                 </>
        //             );
        //         },
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton width={130}/>
        //                 ) : (
        //                     <Tooltip title={params.value}>
        //                         <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{params.value}</span>
        //                     </Tooltip>
        //                 )}
        //             </>
        //         ),
        //     },
        //     {
        //         field: 'Actions',
        //         filterable: false,
        //         headerName: '',
        //         hideable: false,
        //         type: 'string',
        //         editable: false,
        //         disableColumnMenu: true,
        //         sortable: false,
        //         minWidth: 60,
        //         flex: 0.1,
        //         align: 'center',
        //         cellClassName: 'option-cell',
        //         display: 'flex',
        //         renderCell: (params: any) => (
        //             <>
        //                 {loading ? (
        //                     <Skeleton
        //                         width={30}
        //                         height={30}
        //                         animation="wave"
        //                         variant="rounded"
        //                     />
        //                 ) : (
        //                     <IconButton
        //                         aria-label="project-menu"
        //                         sx={{width: '34px'}}
        //                         onClick={(e) => {
        //                             if (params.row.status === 'Active') {
        //                                 handleActiveBtn(e, params.row.index);
        //                             } else if (params.row.status === 'Disabled') {
        //                                 handleDisabledBtn(e, params.row.index);
        //                             } else if (params.row.status === 'Pending Activation') {
        //                                 handlePendingBtn(e, params.row.index);
        //                             }
        //                         }}
        //                     >
        //                         <FontAwesomeIcon
        //                             icon={faEllipsisStrokeVertical}
        //                             fontSize="18px"
        //                         />
        //                     </IconButton>
        //                 )}
        //             </>
        //         ),
        //     },
        // ];
        //   ------------------------------------------------------ filterCategories Function ------------------------------------------------


        const columns: GridColDef[] = [

                {
                    field: 'name',
                    headerName: 'Name',
                    flex: 1,
                    display: 'flex',
                    minWidth: 150,
                    hideable:false,
                    type: "string",
                    renderCell: (params: any) => (
                        <>
                            {isDataLoading ? (
                                <Skeleton
                                    width={30}
                                    height={30}
                                    animation="wave"
                                    variant="rounded"
                                />
                            ) : (
                                <Box sx={{py: 1}}>
                                    <Typography variant="body1" sx={{fontWeight: 500, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap'}}>
                                        {`${params?.row?.fullName || "--"} `}
                                    </Typography>
                                    <Typography variant="subtitle2" color="text.secondary" sx={{mt: 0.5, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap'}}>
                                        {params?.row?.email}
                                    </Typography>
                                </Box>
                            )}
                        </>
                    ),
                },
                {
                    field: "role",
                    headerName: "Role",
                    type: "string",
                    flex: 1,
                    display: 'flex',
                    minWidth: 150,
                    hideable:false,
                    renderCell: (params) => (

                        <>
                            {isDataLoading ? (
                                <Skeleton
                                    width={30}
                                    height={30}
                                    animation="wave"
                                    variant="rounded"
                                />
                            ) : (
                                <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%"> {params?.value || "--"}</Box>
                            )}
                        </>


                    ),
                },
                {
                    field: "status",
                    headerName: "Status",
                    flex: 1,
                    display: 'flex',
                    hideable:false,
                    minWidth: 150,
                    /* renderCell: (params) => (

                        <>
                            {isDataLoading ? (
                                <Skeleton
                                    width={30}
                                    height={30}
                                    animation="wave"
                                    variant="rounded"
                                />
                            ) : (
                                <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%"> {params?.value || "--"}</Box>
                            )}
                        </>

                    ), */
                    renderCell: (params: any) => {
                        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
                        switch (params.value) {
                          case 'Active':
                            color = 'success';
                            break;
                          case 'In Progress':
                            color = 'primary';
                            break;
                          case 'Pending Activation':
                            color = 'warning';
                            break;
                          case 'Deactivated':
                            color = 'info';
                            break;
                          case 'Disabled':
                            color = 'error';
                            break;
                          default:
                            color = 'secondary';
                        }
                
                        return (
                          <>
                            {loading ? (
                              <Skeleton
                                animation="wave"
                                variant="rounded"
                                width={80}
                              />
                            ) : (
                                <>
                                {params?.value ? (
                                <SeverityPill
                                    sx={(theme) => ({
                                    color: theme.palette[color].main,
                                    backgroundColor:
                                        theme.palette.mode === 'dark'
                                        ? 'transparent'
                                        : convertHexToRGBA(theme.palette[color].main, 0.2),
                                    borderColor: theme.palette[color].main,
                                    borderStyle: 'solid',
                                    borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                                    })}
                                >
                                    {params?.value}
                                </SeverityPill>
                              ) : (
                                <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%"> {params?.value || "--"}</Box>
                              )}
                              </>
                            )}
                          </>
                        );
                      },
                },
                {
                    field: "lastActive",
                    headerName: "Last Active",
                    flex: 1,
                    display: 'flex',
                    hideable:false,
                    minWidth: 150,
                    renderCell: (params) => (

                        <>
                            {isDataLoading ? (
                                <Skeleton
                                    width={30}
                                    height={30}
                                    animation="wave"
                                    variant="rounded"
                                />
                            ) : (
                                <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%"> { dayjs(params?.value ).format("YYYY-MMM-DD") || "--"}</Box>
                            )}
                        </>

                    ),

                },
                {
                    field: "jobTitle",
                    headerName: "Job Title",
                    flex: 1,
                    display: 'flex',
                    hideable: true,
                    minWidth: 150,
                    type: "string",
                    renderCell: (params) => (

                        <>
                            {isDataLoading ? (
                                <Skeleton
                                    width={30}
                                    height={30}
                                    animation="wave"
                                    variant="rounded"
                                />
                            ) : (
                                <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%"> {params?.value || "--"}</Box>
                            )}
                        </>

                    ),
                },
                {   
                    field: "team",
                    headerName: "Team",
                    flex: 1,
                    display: 'flex',
                    hideable: true,
                    minWidth: 150,
                    type: "string",
                    renderCell: (params) => (

                        <>
                            {isDataLoading ? (
                                <Skeleton
                                    width={30}
                                    height={30}
                                    animation="wave"
                                    variant="rounded"
                                />) : (<Box display="flex" alignItems="center" justifyContent="flex-start" height="100%"> {params?.value || "--"}</Box>)}

                        </>
                    ),
                },
                {
                    field: "createdAt",
                    headerName: "Created Date",
                    flex: 1,
                    display: 'flex',
                    hideable: true,
                    minWidth: 150,
                    renderCell: (params) => (

                        <>
                            {isDataLoading ? (
                                <Skeleton
                                    width={30}
                                    height={30}
                                    animation="wave"
                                    variant="rounded"
                                />
                            ) : (
                                <Box display="flex" alignItems="center" justifyContent="flex-start" height="100%"> { dayjs(params?.value ).format("YYYY-MMM-DD") || "--"}</Box>
                            )}
                        </>

                    ),
                },
            ]
        ;


// Function to create filterCategories based on columns order
// const filterCategories: FilterCategoryMapping[] = (isManager ? managerColumns : technicianColumns)
//     .map((column) => {
//         const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
//         if (category) {
//             return {
//                 name: category.name,
//                 items: category.items || [], // For checkbox-based categories
//                 value: category.value || null, // For date-based categories
//                 onChange: category.onChange,
//                 isExpanded: category.isExpanded,
//                 selectedDropdownValue: category.selectedDropdownValue || [],
//                 setSelectedDropdownValue: category.setSelectedDropdownValue,
//                 fieldType: category.fieldType,
//             };
//         }
//         return null; // Skip columns that don't have a matching category
//     })
//     .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

//   ----------------------------------------------------------------------------------------------------------------

// Function to fetch user grid data
        const fetchUserGridData = async (incomingParams?: any) => {
            try {
                setIsDataLoading(true);
                const response = await userApi.GetUserGridData(incomingParams);
                console.log('User grid data response:', response);
                // Handle the response data here if needed
                return response;
            } catch (error) {
                console.error('Error fetching user grid data:', error);
                throw error;
            } finally {
                setIsDataLoading(false);
            }
        };

        /**
         *
         * @param page
         * @param pageSize
         */
        const loadGridData = async (page: number, pageSize: number, incomingsearchQuery?:string) => {
            // Include search query in the parameters
            const params = {
                ...paginationModel,
                searchQuery: searchQuery || undefined, // Only include if search query exists
            };
            
            var resultSet = await fetchUserGridData(params) as UserGridResponseDTO;
            resultSet.data.forEach(x => {
                x.fullName = x.firstName + " " + x.lastName;
            })
            const totalRows = resultSet.totalCount;
            const totalPages = resultSet.totalPages;
            setRowCount(totalRows);
            setAllUsersList(resultSet.data);
        };

        // Function to delete selected users
        const handleDeleteUsers = async () => {
            if (selectedRowIds.length === 0) {
                showSnackbar('error', 'No users selected for deletion');
                return;
            }

            try {
                setIsDataLoading(true);
                let successCount = 0;
                let errorCount = 0;
                const errors: string[] = [];

                // Delete each user individually
                for (const userId of selectedRowIds) {
                    try {
                        await userApi.DeleteUserIndividual(userId);
                        successCount++;
                    } catch (error: any) {
                        errorCount++;
                        const errorMessage = error?.message || error?.error || 'Unknown error occurred';
                        errors.push(`User ID ${userId}: ${errorMessage}`);
                        console.error(`Failed to delete user ${userId}:`, error);
                    }
                }

                // Show appropriate snackbar based on results
                if (successCount > 0 && errorCount === 0) {
                    showSnackbar(
                        'success', 
                        successCount === 1 ? 'User deleted successfully' : `${successCount} users deleted successfully`
                    );
                } else if (successCount > 0 && errorCount > 0) {
                    showSnackbar(
                        'warning', 
                        `${successCount} users deleted successfully, ${errorCount} failed. Check console for details.`
                    );
                } else {
                    showSnackbar('error', 'Failed to delete users. Check console for details.');
                }

                // Clear selection and refresh grid data
                setSelectedRowIds([]);
                setRowSelectionModel(false);
                await loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery);

            } catch (error) {
                console.error('Error during bulk delete operation:', error);
                showSnackbar('error', 'An unexpected error occurred during deletion');
            } finally {
                setIsDataLoading(false);
            }
        };


        useEffect(() => {
            loadGridData(paginationModel.page, paginationModel.pageSize, searchQuery).then(r => console.log(r));
        }, [paginationModel.page, paginationModel.pageSize, searchQuery]);

// Handle pagination model change
        const handlePaginationModelChange = (newPaginationModel) => {

            // If page size changed, reset page to 0
            if (newPaginationModel.pageSize !== paginationModel.pageSize) {
                setPaginationModel({
                    page: 0,
                    pageSize: newPaginationModel.pageSize
                });
            } else {
                setPaginationModel(newPaginationModel);
            }


            // setPaginationModel(newPaginationModel);
        };

// Add ref to track if data has been fetched
        const hasFetchedData = useRef(false);

// Network call to get filter options before grid renders
        useEffect(() => {
            // Prevent double execution in development mode
            if (hasFetchedData.current) {
                return;
            }

            const fetchFilterOptions = async () => {
                try {
                    hasFetchedData.current = true;
                    setIsDataLoading(true);
                    debugger;
                    const response: FilterResponseDTO = await userApi.GetFilterOptions() as FilterResponseDTO;

                    console.log('Filter options response:', response);

                    // After filter options are successfully fetched, call GetUserGridData
                    const userResponse = await fetchUserGridData() as UserGridResponseDTO;
                    userResponse.data.forEach(x => {
                        x.fullName = x.firstName + " " + x.lastName;
                    })
                    const totalRows = userResponse.totalCount;
                    const totalPages = userResponse.totalPages;
                    setAllUsersList(userResponse.data);

                    return response;

                } catch (error) {
                    console.error('Error fetching filter options:', error);
                    hasFetchedData.current = false; // Reset on error to allow retry
                    setIsDataLoading(false); // Reset loading state on error
                    return null;
                }
            };

            fetchFilterOptions().then(r => console.log(r));
        }, []);


        useEffect(() => {
            // const supervisorCountMap: { [key: string]: number } = {};
            // const rolesCountMap: { [key: string]: number } = {};
            // const licenseCountMap: { [key: string]: number } = {};
            // const organizationCountMap: { [key: string]: number } = {};
            // const statusCountMap: { [key: string]: number } = {};
            //
            // // Iterate over the ticketRows to count occurrences of both projects and statuses
            // rows.forEach((userRows) => {
            //     const {supervisor, role, license, organization, status} = userRows;
            //
            //     // Count projects
            //     if (supervisor) {
            //         supervisorCountMap[supervisor] = (supervisorCountMap[supervisor] || 0) + 1;
            //     }
            //
            //     rolesCountMap[role] = (rolesCountMap[role] || 0) + 1;
            //
            //     licenseCountMap[license] = (licenseCountMap[license] || 0) + 1;
            //     organizationCountMap[organization] = (organizationCountMap[organization] || 0) + 1;
            //     statusCountMap[status] = (statusCountMap[status] || 0) + 1;
            // });
            //
            // // Helper function to convert count map to array of objects and sort alphabetically
            // const mapToArray = (countMap: { [key: string]: number }) =>
            //     Object.keys(countMap)
            //         .map((key, index) => ({
            //             id: index + 1, // Assign a unique id based on the index
            //             label: key,
            //             count: countMap[key],
            //             checked: false, // Default value for checked
            //         }))
            //         .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label
            //
            // setSupervisor(mapToArray(supervisorCountMap));
            // setRoles(mapToArray(rolesCountMap));
            // setLicense(mapToArray(licenseCountMap));
            // setOrganization(mapToArray(organizationCountMap));
            // setStatus(mapToArray(statusCountMap));
            //
            // // Store initial states
            // setInitialSupervisor(mapToArray(supervisorCountMap));
            // setInitialRoles(mapToArray(rolesCountMap));
            // setInitialLicense(mapToArray(licenseCountMap));
            // setInitialOrganization(mapToArray(organizationCountMap));
            // setInitialStatus(mapToArray(statusCountMap));
        }, []);
//const columns = useMemo(() => getDynamicData(role, managerColumns, technicianColumns), [role]);
        const theme = useTheme();
        const macUp = useMediaQuery((theme: Theme) => theme.breakpoints.down(1400));
        const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
        const smallLaptopSize = useMediaQuery(theme.breakpoints.down(1367));
        const macSize = useMediaQuery(theme.breakpoints.down(1601));
        const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
        return (
            <UserGroupPermissionGuard>
                {/* <Stack pb={2}> */}
                    {/*<Grid*/}
                    {/*    container*/}
                    {/*    disableEqualOverflow*/}
                    {/*    spacing={2}*/}
                    {/*>*/}
                    {/*    <Grid*/}
                    {/*        xs={12}*/}
                    {/*        md={6}*/}
                    {/*        lg={3}*/}
                    {/*    >*/}
                    {/*        <CustomWidgetCard*/}
                    {/*            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}*/}
                    {/*            showTitleAndValue={true}*/}
                    {/*            showAmount={true}*/}
                    {/*            title="Total Users"*/}
                    {/*            amount="50"*/}
                    {/*            avatarIcon={faUsers}*/}
                    {/*            showAvatarLeft={true}*/}
                    {/*            cardHeight="88px"*/}
                    {/*            avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}*/}
                    {/*            avatarIconHeight={30}*/}
                    {/*            avatarIconWidth={30}*/}
                    {/*            iconColor="primary.main"*/}
                    {/*            showCardContent={false}*/}
                    {/*        />*/}
                    {/*    </Grid>*/}
                    {/*    {isManager && (*/}
                    {/*        <Grid*/}
                    {/*            xs={12}*/}
                    {/*            md={6}*/}
                    {/*            lg={3}*/}
                    {/*        >*/}
                    {/*            <CustomWidgetCard*/}
                    {/*                widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}*/}
                    {/*                showTitleAndValue={true}*/}
                    {/*                showAmount={true}*/}
                    {/*                title="Active"*/}
                    {/*                amount="41"*/}
                    {/*                avatarIcon={faUser}*/}
                    {/*                showAvatarLeft={true}*/}
                    {/*                cardHeight="88px"*/}
                    {/*                avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}*/}
                    {/*                avatarIconHeight={30}*/}
                    {/*                avatarIconWidth={30}*/}
                    {/*                iconColor="primary.main"*/}
                    {/*                showBadge={true}*/}
                    {/*                badgeColor="#2ED61E"*/}
                    {/*                showCardContent={false}*/}
                    {/*            />*/}
                    {/*        </Grid>*/}
                    {/*    )}*/}
                    {/*    <Grid*/}
                    {/*        xs={12}*/}
                    {/*        md={6}*/}
                    {/*        lg={3}*/}
                    {/*    >*/}
                    {/*        <CustomWidgetCard*/}
                    {/*            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}*/}
                    {/*            showTitleAndValue={true}*/}
                    {/*            showAmount={true}*/}
                    {/*            title="Pending"*/}
                    {/*            amount="4"*/}
                    {/*            avatarIcon={faUser}*/}
                    {/*            showAvatarLeft={true}*/}
                    {/*            cardHeight="88px"*/}
                    {/*            avatarColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}*/}
                    {/*            avatarIconHeight={30}*/}
                    {/*            avatarIconWidth={30}*/}
                    {/*            iconColor="primary.main"*/}
                    {/*            showBadge={true}*/}
                    {/*            badgeColor="red"*/}
                    {/*            showCardContent={false}*/}
                    {/*        />*/}
                    {/*    </Grid>*/}
                    {/*    <Grid*/}
                    {/*        xs={12}*/}
                    {/*        md={6}*/}
                    {/*        lg={3}*/}
                    {/*    >*/}
                    {/*        <CustomWidgetCard*/}
                    {/*            widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}*/}
                    {/*            showTitleAndValue={true}*/}
                    {/*            showAmount={true}*/}
                    {/*            cardBackgroundColor={(theme) =>*/}
                    {/*                theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'*/}
                    {/*            }*/}
                    {/*            titleColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.200' : 'white')}*/}
                    {/*            title="Deactive"*/}
                    {/*            amountColor="white"*/}
                    {/*            amount="5"*/}
                    {/*            avatarIcon={faUser}*/}
                    {/*            showAvatarLeft={true}*/}
                    {/*            cardHeight="88px"*/}
                    {/*            avatarColor={(theme) =>*/}
                    {/*                theme.palette.mode === 'dark' ? 'primary.dark' : 'primary.main'*/}
                    {/*            }*/}
                    {/*            avatarIconHeight={30}*/}
                    {/*            avatarIconWidth={30}*/}
                    {/*            iconColor={(theme) => (theme.palette.mode === 'dark' ? 'neutral.200' : 'neutral.100')}*/}
                    {/*            showCardContent={false}*/}
                    {/*        />*/}
                    {/*    </Grid>*/}
                    {/*</Grid>*/}
                {/* </Stack> */}
                <Card
                    sx={{
                        minHeight: 'calc(100vh - 240px)',
                    }}
                >
                    {/* <Box
          sx={{
            py: 2,
            px: 2,
          }}
        >
          <UserFilterBar
            placeHolderText="Search Users"
            openDrawer={userDrawerOpen}
          /> 
        </Box> */}
                    <div style={{height: 'calc(100vh - 136px)'}}>

                        <StyledDataGrid
                            rows={allUsersList}
                            columns={columns} //columns || []
                            density={density}
                            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                            sx={dataGridStylesListView}
                            pagination={showPagination}
                            paginationMode="server"
                            paginationModel={paginationModel}
                            onPaginationModelChange={handlePaginationModelChange}
                            loading={isDataLoading}
                            rowCount={rowCount}
                            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                            pageSizeOptions={[100, 250, 500]}
                            checkboxSelection
                            disableRowSelectionOnClick
                            disableAggregation
                            getRowHeight={() => 'auto'}
                            disableRowGrouping
                            slots={{
                                toolbar: CustomToolbar,
                                noRowsOverlay: CustomNoRowsOverlay,
                                noResultsOverlay: CustomNoResultOverlay,
                            }}
                            slotProps={{
                                panel: {
                                    anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                                    placement: 'bottom-end',
                                    ...(isFilterActive === false && {
                                        placement: 'bottom-end',
                                    }),
                                },
                                toolbar: {
                                    setFilterButtonEl,
                                    setColumnsButtonEl,
                                    setFilterActive,
                                    loadingState: isDataLoading || loading,
                                    showCustomMenuButton: true,
                                    showFilterButton: false,
                                    onCustomFilterButtonClick,
                                    showCustomFilterButton: true,
                                    appliedFilterCount, // Use memoized filter count here
                                    resetFilters,
                                    showInviteButton: false,
                                    inviteButtonText: 'Invite',
                                    inviteButtonIcon: faUser,
                                    onInviteButtonClick: userDrawerOpen,
                                    // Search functionality props
                                    showSearchBar: true,
                                    searchPlaceholder: 'Search users...',
                                    enableRealTimeFiltering: enableRealTimeSearch,
                                    onSearchSubmit: handleSearchSubmit,
                                    customMenuButtonProps: {
                                        buttonText: 'Create',
                                        startIcon: faPlus,
                                        buttonVariant: 'contained',
                                        menuItems: [
                                            {
                                                icon: faUser,
                                                title: 'Single User',
                                                text: 'Set up a single user account',
                                                onClick: () => {
                                                    router.push(paths.dashboard.users.createUser.index);
                                                    handleClose();
                                                },
                                            },
                                            {
                                                icon: faUsers,
                                                title: 'Bulk User',
                                                text: 'Set up accounts for multiple users',
                                                onClick: () => {
                                                    router.push(paths.dashboard.users.bulkUsers.index);
                                                    handleClose();
                                                },
                                            },
                                        ],
                                    },
                                    RowSelectionModel: rowSelectionModel,
                                    onTrashButtonClick: () => {
                                        setDeleteDialogOpen(true);
                                    },
                                    showEllipsisButton: true,
                                    menuItems: [
                                        {
                                            text: 'Disable',
                                            onClick: () => {
                                                handleClose();
                                                setDisableDialogOpen(true);
                                            },
                                        },
                                        {
                                            text: 'Restore',
                                            onClick: () => {
                                                handleClose();
                                                setRestoreDialogOpen(true);
                                            },
                                        },
                                    ],
                                    showEllipsisMenuButton: false,
                                    showExportButton: true,
                                    onExportButtonClick: handleExport,
                                    exportButtonText: 'Export',
                                    exportButtonIcon: faDownload,
                                } as any,
                                columnsPanel: {
                                    sx: {
                                        [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                                            {
                                                display: 'none',
                                            },
                                    },
                                },
                            }}

                            onRowSelectionModelChange={(newRowSelectionModel) => {
                                setSelectedRowIds(newRowSelectionModel as string[]);
                                setRowSelectionModel(newRowSelectionModel.length > 0);
                            }}
                        />
                    </div>
                </Card>
                <Menu
                    id="project-menu"
                    anchorEl={anchorActiveBtn}
                    open={openActiveBtn}
                    onClose={() => {
                        handleClose();
                    }}
                    MenuListProps={{
                        'aria-labelledby': 'project-menu',
                    }}
                >
                    <MenuItem
                        onClick={() => {
                            handleClose();
                            router.push(paths.dashboard.users.userDetails.index);
                        }}
                    >
                        Edit
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setRowLevelAction(true);
                            setDisableDialogOpen(true);
                            handleClose();
                        }}
                    >
                        Disable
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setRowLevelAction(true);
                            setDeleteDialogOpen(true);
                            handleClose();
                        }}
                    >
                        Delete
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            handleClose();
                            showSnackbar('success', 'Password reset email sent successfully');
                        }}
                    >
                        Send Reset Password Email
                    </MenuItem>
                </Menu>

                <Menu
                    id="project-menu"
                    anchorEl={anchorDisabledBtn}
                    open={openDisabledBtn}
                    onClose={() => {
                        handleClose();
                    }}
                    MenuListProps={{
                        'aria-labelledby': 'project-menu',
                    }}
                >
                    <MenuItem
                        onClick={() => {
                            setRowLevelAction(true);
                            setRestoreDialogOpen(true);
                            handleClose();
                        }}
                    >
                        Restore
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setRowLevelAction(true);
                            setDeleteDialogOpen(true);
                            handleClose();
                        }}
                    >
                        Delete
                    </MenuItem>
                </Menu>

                <Menu
                    id="project-menu"
                    anchorEl={anchorPendingBtn}
                    open={openPendingBtn}
                    onClose={() => {
                        handleClose();
                    }}
                    MenuListProps={{
                        'aria-labelledby': 'project-menu',
                    }}
                >
                    <MenuItem
                        onClick={() => {
                            handleClose();
                            router.push(paths.dashboard.users.userDetails.index);
                        }}
                    >
                        Edit
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setRowLevelAction(true);
                            setDisableDialogOpen(true);
                            handleClose();
                        }}
                    >
                        Disable
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            setRowLevelAction(true);
                            setDeleteDialogOpen(true);
                            handleClose();
                        }}
                    >
                        Delete
                    </MenuItem>
                    <MenuItem
                        onClick={() => {
                            handleClose();
                            showSnackbar('success', 'Activation email resent successfully');
                        }}
                    >
                        Resend Activation Email
                    </MenuItem>
                </Menu>

                <CustomDrawer
                    isOpen={openDrawer}
                    onClose={userDrawerClose}
                    title={'Users & Groups'}
                    subTitle={'Invite User(s)'}
                    drawerWidth={600}
                    actionButton={
                        <>
                            <Button
                                onClick={userDrawerClose}
                                variant="text"
                                sx={{color: 'inherit'}}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => {
                                    userDrawerClose(), showSnackbar('success', 'Invite(s) sent successfully');
                                }}
                                variant="contained"
                            >
                                Send
                            </Button>
                        </>
                    }
                    content={
                        <Scrollbar sx={{maxHeight: 'calc(100vh - 116px)'}}>
                            <Box
                                component="form"
                                sx={{flexGrow: 1, height: 'auto'}}
                            >
                                <Typography
                                    variant="subtitle1"
                                    mb={1}
                                >
                                    Choose Role
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    mb={1.5}
                                >
                                    Select a role for the user(s)
                                </Typography>
                                <Stack
                                    gap={3}
                                    mb={3}
                                >
                                    <TextField
                                        sx={{width: '100%', fontWeight: 500, fontSize: 20}}
                                        select
                                        label="Role"
                                        variant="filled"
                                    >
                                        {Role.map((option) => (
                                            <MenuItem
                                                key={option.id}
                                                value={option.id}
                                            >
                                                {option.name}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                    <Accordion
                                        expanded={expanded === 'panel1'}
                                        onChange={handleChange('panel1')}
                                        sx={{
                                            borderRadius: '10px !important',
                                        }}
                                    >
                                        <AccordionSummary
                                            aria-controls="panel1d-content"
                                            id="panel1d-header"
                                            expanded={expanded === 'panel1'}
                                        >
                                            <Typography>View Permissions</Typography>
                                        </AccordionSummary>
                                        <AccordionDetails>
                                            <Stack gap={2}>
                                                <Stack
                                                    gap={1.5}
                                                    sx={(theme) => ({
                                                        flexWrap: 'wrap',
                                                        '& > .MuiChip-root': {
                                                            width: '180px',
                                                            transition: 'background-color 0.3s ease',
                                                            border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                            '&:hover': {
                                                                backgroundColor:
                                                                    theme.palette.mode === 'dark'
                                                                        ? 'transparent'
                                                                        : 'rgba(0, 0, 0, 0.1)',
                                                            },
                                                        },
                                                    })}
                                                >
                                                    <Typography variant="h6">Projects</Typography>
                                                    <Stack
                                                        gap={1}
                                                        direction="row"
                                                        sx={(theme) => ({
                                                            flexWrap: 'wrap',
                                                            '& > .MuiChip-root': {
                                                                width: 'auto',
                                                                transition: 'background-color 0.3s ease',
                                                                border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                                '&:hover': {
                                                                    backgroundColor:
                                                                        theme.palette.mode === 'dark'
                                                                            ? 'transparent'
                                                                            : 'rgba(0, 0, 0, 0.1)',
                                                                },
                                                            },
                                                        })}
                                                    >
                                                        <Chip label="Manage Projects"/>
                                                        <Chip label="View Projects"/>
                                                        <Chip label="Configure Projects"/>
                                                    </Stack>
                                                </Stack>
                                                <Stack gap={1.5}>
                                                    <Typography variant="h6">Locations</Typography>
                                                    <Stack
                                                        gap={1}
                                                        direction="row"
                                                        sx={(theme) => ({
                                                            flexWrap: 'wrap',
                                                            '& > .MuiChip-root': {
                                                                width: 'auto',
                                                                transition: 'background-color 0.3s ease',
                                                                border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                                '&:hover': {
                                                                    backgroundColor:
                                                                        theme.palette.mode === 'dark'
                                                                            ? 'transparent'
                                                                            : 'rgba(0, 0, 0, 0.1)',
                                                                },
                                                            },
                                                        })}
                                                    >
                                                        <Chip label="Manage Locations"/>
                                                        <Chip label="View Locations"/>
                                                        <Chip label="Configure Locations"/>
                                                    </Stack>
                                                </Stack>
                                                <Stack gap={1.5}>
                                                    <Typography variant="h6">Tickets</Typography>
                                                    <Stack
                                                        gap={1}
                                                        direction="row"
                                                        sx={(theme) => ({
                                                            flexWrap: 'wrap',
                                                            '& > .MuiChip-root': {
                                                                width: 'auto',
                                                                transition: 'background-color 0.3s ease',
                                                                border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                                '&:hover': {
                                                                    backgroundColor:
                                                                        theme.palette.mode === 'dark'
                                                                            ? 'transparent'
                                                                            : 'rgba(0, 0, 0, 0.1)',
                                                                },
                                                            },
                                                        })}
                                                    >
                                                        <Chip label="Manage Tickets"/>
                                                        <Chip label="View Tickets"/>
                                                        <Chip label="Configure Tickets"/>
                                                    </Stack>
                                                </Stack>
                                                <Stack gap={1.5}>
                                                    <Typography variant="h6">Users</Typography>
                                                    <Stack
                                                        gap={1}
                                                        direction="row"
                                                        sx={(theme) => ({
                                                            flexWrap: 'wrap',
                                                            '& > .MuiChip-root': {
                                                                width: 'auto',
                                                                border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                                                '&:hover': {
                                                                    backgroundColor:
                                                                        theme.palette.mode === 'dark'
                                                                            ? 'transparent'
                                                                            : 'rgba(0, 0, 0, 0.1)',
                                                                },
                                                            },
                                                        })}
                                                    >
                                                        <Chip label="Manage Users"/>
                                                        <Chip label="View Users"/>
                                                        <Chip label="Configure Users"/>
                                                    </Stack>
                                                </Stack>
                                            </Stack>
                                        </AccordionDetails>
                                    </Accordion>
                                </Stack>
                                <Typography
                                    variant="subtitle1"
                                    mb={1}
                                >
                                    Choose License
                                </Typography>
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    mb={1.5}
                                >
                                    Select a License for team members that you are about to invite
                                </Typography>
                                <Stack
                                    gap={3}
                                    mb={3}
                                >
                                    <TextField
                                        sx={{width: '100%', fontWeight: 500, fontSize: 20}}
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
                                <Stack gap={2}>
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
                                            mb={0.5}
                                        >
                                            Email invitations will be sent to the users. Once accepted, they will gain
                                            access to the selected role.
                                        </Typography>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            mb={1.5}
                                        >
                                            <strong>Note: </strong>Separate multiple email addresses with commas.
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
                                            Enter an invitation message to be sent to the users
                                        </Typography>
                                        <TextField
                                            fullWidth
                                            label="Message"
                                            placeholder="Type your invitation message here"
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
                <CustomDialog
                    id="dialog-deletion"
                    isOpen={isDeleteDialogOpen}
                    onClose={handleDialogClose}
                    icon={faTrash}
                    iconBackgroundColor="error.main"
                    title={isRowLevelAction ? 'Delete User' : 'Delete User(s)'}
                    content={
                        isRowLevelAction
                            ? 'Are you sure you want to delete this user?'
                            : 'Are you sure you want to delete the selected user(s)?'
                    }
                    button1Text={'No'}
                    button2Text={'Yes'}
                    Button1={() => {
                        setDeleteDialogOpen(false);
                        setTimeout(() => {
                            setRowLevelAction(false);
                        }, 1000);
                    }}
                    Button2={async () => {
                        setDeleteDialogOpen(false);
                        await handleDeleteUsers();
                        setTimeout(() => {
                            setRowLevelAction(false);
                        }, 1000);
                    }}
                />
                <CustomDialog
                    isOpen={isDisableDialogOpen}
                    onClose={handleDialogClose}
                    icon={isRowLevelAction ? faUserSlash : faUsersSlash}
                    iconBackgroundColor="warning.main"
                    title={isRowLevelAction ? 'Disable User' : 'Disable User(s)'}
                    content={
                        <>
                            <Stack
                                gap={1}
                                alignItems="center"
                            >
                                <Typography variant="body2">
                                    {isRowLevelAction
                                        ? 'Are you sure you want to disable this user?'
                                        : 'Are you sure you want to disable the selected user(s)?'}
                                </Typography>
                                {!isRowLevelAction && (
                                    <Typography variant="body2">
                                        <strong>Note:</strong> {'Only active user(s) will be disabled.'}
                                    </Typography>
                                )}
                            </Stack>
                        </>
                    }
                    button1Text={'No'}
                    button2Text={'Yes'}
                    Button1={() => {
                        setDisableDialogOpen(false);
                        setTimeout(() => {
                            setRowLevelAction(false);
                        }, 1000);
                    }}
                    Button2={() => {
                        showSnackbar(
                            'success',
                            isRowLevelAction ? 'User disabled successfully' : 'User(s) disabled successfully'
                        );
                        setDisableDialogOpen(false);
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
                    title={isRowLevelAction ? 'Restore User' : 'Restore User(s)'}
                    content={
                        <>
                            <Stack
                                gap={1}
                                alignItems="center"
                            >
                                <Typography variant="body2">
                                    {isRowLevelAction
                                        ? 'Are you sure you want to restore this user?'
                                        : 'Are you sure you want to restore the selected user(s)?'}
                                </Typography>
                                {!isRowLevelAction && (
                                    <Typography variant="body2">
                                        <strong>Note:</strong> {'Only disabled user(s) will be restored.'}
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
                            isRowLevelAction ? 'User restored successfully' : 'User(s) restored successfully'
                        );
                        setRestoreDialogOpen(false);
                        setTimeout(() => {
                            setRowLevelAction(false);
                        }, 1000);
                    }}
                />
                {/* Use the AdvancedFiltersPanel component */}
                <AdvancedFiltersPanel
                    ref={advancedFiltersPanelRef}
                    open={openAdvanceFilters}
                    onClose={handleCloseAdvanceFilters}
                    onApplyFilters={handleApplyFilters}
                    onDockChange={handleDockChange}
                    handleDateChange={handleDateChange}
                    appliedFilters={appliedFilters}
                    filterCategories={[]}/>
            </UserGroupPermissionGuard>
        );
    }
;

export default Page;
