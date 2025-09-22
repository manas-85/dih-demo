'use client';

import React, { useCallback, useEffect, useState, useRef, RefObject } from 'react';
import * as Yup from 'yup';
import { useFormik, FormikHelpers, FormikValues } from 'formik';
import { useRouter } from 'src/lib/hooks/use-router';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { paths } from 'src/paths';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import {
  faLocationCheck,
  faTriangleExclamation,
  faSearch,
  faChevronLeft,
  faChevronRight,
  faAngleDown,
} from '@fortawesome/pro-light-svg-icons';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

import { faTimes, faArrowRight } from '@fortawesome/pro-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import EastIcon from '@mui/icons-material/East';
import {
  Autocomplete,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
  IconButton,
  SvgIcon,
  Drawer,
  Skeleton,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  styled,
  Checkbox,
  AvatarGroup,
  Avatar,
  Tooltip,
} from '@mui/material';
import toast from 'react-hot-toast';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import {
  CustomRouterLink,
  StyledDataGrid,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  convertHexToRGBA,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { CustomEditableInputFields } from 'src/custom-components/custom-input-fields/custom-editable-input-fields';
import { alpha } from '@mui/system/colorManipulator';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { green, success, info, warning, error } from 'src/theme/colors';
import { SeverityPill } from 'src/components/severity-pill';
import NextLink from 'next/link';
import {
  GridColDef,
  GridFilterModel,
  GridDensity,
  GridRowSelectionModel,
  GridPaginationModel,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  useGridApiContext,
  GridRenderEditCellParams,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  GridCellModesModel,
  GridCellModes,
  GridCellParams,
} from '@mui/x-data-grid-premium';
import { locationRows } from 'src/app/dashboard/tickets/table-data/ticket-locations';
import { colorRows } from 'src/app/dashboard/my-projects/table-data/color-table';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';

interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

interface Params {
  id: string | number;
  field: string;
}

const State = [
  {
    id: 0,
    name: 'AR',
  },
  {
    id: 1,
    name: 'KY',
  },
  {
    id: 2,
    name: 'NJ',
  },
  {
    id: 3,
    name: 'MA',
  },
  {
    id: 4,
    name: 'MD',
  },
  {
    id: 5,
    name: 'NE',
  },
  {
    id: 6,
    name: 'LA',
  },
  {
    id: 7,
    name: 'WA',
  },
  {
    id: 8,
    name: 'FL',
  },
];

const City = [
  {
    id: 0,
    name: 'Hope ',
  },
  {
    id: 1,
    name: 'Louisville',
  },
  {
    id: 2,
    name: 'Jersey City',
  },
  {
    id: 3,
    name: 'Boston',
  },
  {
    id: 4,
    name: 'Baltimore',
  },
  {
    id: 5,
    name: 'Omaha',
  },
  {
    id: 6,
    name: 'New Orleans',
  },
  {
    id: 7,
    name: 'Seattle',
  },
  {
    id: 8,
    name: 'Webster',
  },
];

const Region = [
  {
    id: 0,
    name: 'South',
  },
  {
    id: 1,
    name: 'South',
  },
  {
    id: 2,
    name: 'Mid-Atlantic',
  },
  {
    id: 3,
    name: 'Northeast',
  },
  {
    id: 4,
    name: 'South',
  },
  {
    id: 5,
    name: 'Midwest',
  },
  {
    id: 6,
    name: 'South',
  },
  {
    id: 7,
    name: 'Pacific Northwest',
  },
  {
    id: 8,
    name: 'Pandhandle',
  },
];

const FieldEngineer = [
  {
    id: 0,
    name: 'David Taylor',
  },
  {
    id: 1,
    name: 'Olivia Thomas',
  },
  {
    id: 2,
    name: 'Eva Wilson',
  },
  {
    id: 3,
    name: 'Simon Moore',
  },
  {
    id: 4,
    name: 'Zoe Jackson',
  },
  {
    id: 5,
    name: 'Nick Garcia',
  },
  {
    id: 6,
    name: 'Sara Miller',
  },
  {
    id: 7,
    name: 'Jamie Anderson',
  },
  {
    id: 8,
    name: 'Max Harris',
  },
];

const LocationType = [
  {
    id: 0,
    name: 'DAS',
  },
  {
    id: 1,
    name: 'Macro',
  },
  {
    id: 2,
    name: 'Micro',
  },
  {
    id: 3,
    name: 'RAN',
  },
];

const LocationManager = [
  {
    id: 0,
    name: 'Mark Cooper',
  },
  {
    id: 1,
    name: 'Sophia Bailey',
  },
  {
    id: 2,
    name: 'Ethan Foster',
  },
  {
    id: 3,
    name: 'Grace Russell',
  },
  {
    id: 4,
    name: 'James Brooks',
  },
  {
    id: 5,
    name: 'Chloe Murphy',
  },
  {
    id: 6,
    name: 'Alice Spencer',
  },
];

const Template = [
  {
    id: 0,
    name: 'Maintenance',
  },
  {
    id: 1,
    name: 'Deployment',
  },
  {
    id: 2,
    name: 'Operations',
  },
  {
    id: 3,
    name: 'Inspection',
  },
  {
    id: 4,
    name: 'Assets',
  },
];

const TicketForm = [
  {
    id: 0,
    name: 'Preventive Maintenance',
  },
  {
    id: 1,
    name: 'Corrective Maintenance',
  },
  {
    id: 2,
    name: 'Site Assessment',
  },
  {
    id: 3,
    name: 'Site Acquisition Report (SAR)',
  },
  {
    id: 4,
    name: 'C&I Acceptance',
  },
  {
    id: 5,
    name: 'PAC',
  },
  {
    id: 6,
    name: 'Backhaul Troubleshooting',
  },
  {
    id: 7,
    name: 'Site Access Management',
  },
  {
    id: 8,
    name: 'Performance Testing',
  },
  {
    id: 9,
    name: 'Performance Check',
  },
  {
    id: 10,
    name: 'Asset Audit',
  },
];

const Country = [
  { id: 0, name: 'Afghanistan', code: 'AF' },
  { id: 1, name: 'Åland Islands', code: 'AX' },
  { id: 2, name: 'Albania', code: 'AL' },
  { id: 3, name: 'Algeria', code: 'DZ' },
  { id: 4, name: 'American Samoa', code: 'AS' },
  { id: 5, name: 'AndorrA', code: 'AD' },
  { id: 6, name: 'Angola', code: 'AO' },
  { id: 7, name: 'Anguilla', code: 'AI' },
  { id: 8, name: 'Antarctica', code: 'AQ' },
  { id: 9, name: 'Antigua and Barbuda', code: 'AG' },
  { id: 10, name: 'Argentina', code: 'AR' },
  { id: 11, name: 'Armenia', code: 'AM' },
  { id: 12, name: 'Aruba', code: 'AW' },
  { id: 13, name: 'Australia', code: 'AU' },
  { id: 14, name: 'Austria', code: 'AT' },
  { id: 15, name: 'Azerbaijan', code: 'AZ' },
  { id: 16, name: 'Bahamas', code: 'BS' },
  { id: 17, name: 'Bahrain', code: 'BH' },
  { id: 18, name: 'Bangladesh', code: 'BD' },
  { id: 19, name: 'Barbados', code: 'BB' },
  { id: 20, name: 'Belarus', code: 'BY' },
  { id: 21, name: 'Belgium', code: 'BE' },
  { id: 22, name: 'Belize', code: 'BZ' },
  { id: 23, name: 'Benin', code: 'BJ' },
  { id: 24, name: 'Bermuda', code: 'BM' },
  { id: 25, name: 'Bhutan', code: 'BT' },
  { id: 26, name: 'Bolivia', code: 'BO' },
  { id: 27, name: 'Bosnia and Herzegovina', code: 'BA' },
  { id: 28, name: 'Botswana', code: 'BW' },
  { id: 29, name: 'Bouvet Island', code: 'BV' },
  { id: 30, name: 'Brazil', code: 'BR' },
  { id: 31, name: 'British Indian Ocean Territory', code: 'IO' },
  { id: 32, name: 'Brunei Darussalam', code: 'BN' },
  { id: 33, name: 'Bulgaria', code: 'BG' },
  { id: 34, name: 'Burkina Faso', code: 'BF' },
  { id: 35, name: 'Burundi', code: 'BI' },
  { id: 36, name: 'Cambodia', code: 'KH' },
  { id: 37, name: 'Cameroon', code: 'CM' },
  { id: 38, name: 'Canada', code: 'CA' },
  { id: 39, name: 'Cape Verde', code: 'CV' },
  { id: 40, name: 'Cayman Islands', code: 'KY' },
  { id: 41, name: 'Central African Republic', code: 'CF' },
  { id: 42, name: 'Chad', code: 'TD' },
  { id: 43, name: 'Chile', code: 'CL' },
  { id: 44, name: 'China', code: 'CN' },
  { id: 45, name: 'Christmas Island', code: 'CX' },
  { id: 46, name: 'Cocos (Keeling) Islands', code: 'CC' },
  { id: 47, name: 'Colombia', code: 'CO' },
  { id: 48, name: 'Comoros', code: 'KM' },
  { id: 49, name: 'Congo', code: 'CG' },
  { id: 50, name: 'Congo, The Democratic Republic of the', code: 'CD' },
  { id: 51, name: 'Cook Islands', code: 'CK' },
  { id: 52, name: 'Costa Rica', code: 'CR' },
  { id: 53, name: "Cote D'Ivoire", code: 'CI' },
  { id: 54, name: 'Croatia', code: 'HR' },
  { id: 55, name: 'Cuba', code: 'CU' },
  { id: 56, name: 'Cyprus', code: 'CY' },
  { id: 57, name: 'Czech Republic', code: 'CZ' },
  { id: 58, name: 'Denmark', code: 'DK' },
  { id: 59, name: 'Djibouti', code: 'DJ' },
  { id: 60, name: 'Dominica', code: 'DM' },
  { id: 61, name: 'Dominican Republic', code: 'DO' },
  { id: 62, name: 'Ecuador', code: 'EC' },
  { id: 63, name: 'Egypt', code: 'EG' },
  { id: 64, name: 'El Salvador', code: 'SV' },
  { id: 65, name: 'Equatorial Guinea', code: 'GQ' },
  { id: 66, name: 'Eritrea', code: 'ER' },
  { id: 67, name: 'Estonia', code: 'EE' },
  { id: 68, name: 'Ethiopia', code: 'ET' },
  { id: 69, name: 'Falkland Islands (Malvinas)', code: 'FK' },
  { id: 70, name: 'Faroe Islands', code: 'FO' },
  { id: 71, name: 'Fiji', code: 'FJ' },
  { id: 72, name: 'Finland', code: 'FI' },
  { id: 73, name: 'France', code: 'FR' },
  { id: 74, name: 'French Guiana', code: 'GF' },
  { id: 75, name: 'French Polynesia', code: 'PF' },
  { id: 76, name: 'French Southern Territories', code: 'TF' },
  { id: 77, name: 'Gabon', code: 'GA' },
  { id: 78, name: 'Gambia', code: 'GM' },
  { id: 79, name: 'Georgia', code: 'GE' },
  { id: 80, name: 'Germany', code: 'DE' },
  { id: 81, name: 'Ghana', code: 'GH' },
  { id: 82, name: 'Gibraltar', code: 'GI' },
  { id: 83, name: 'Greece', code: 'GR' },
  { id: 84, name: 'Greenland', code: 'GL' },
  { id: 85, name: 'Grenada', code: 'GD' },
  { id: 86, name: 'Guadeloupe', code: 'GP' },
  { id: 87, name: 'Guam', code: 'GU' },
  { id: 88, name: 'Guatemala', code: 'GT' },
  { id: 89, name: 'Guernsey', code: 'GG' },
  { id: 90, name: 'Guinea', code: 'GN' },
  { id: 91, name: 'Guinea-Bissau', code: 'GW' },
  { id: 92, name: 'Guyana', code: 'GY' },
  { id: 93, name: 'Haiti', code: 'HT' },
  { id: 94, name: 'Heard Island and Mcdonald Islands', code: 'HM' },
  { id: 95, name: 'Holy See (Vatican City State)', code: 'VA' },
  { id: 96, name: 'Honduras', code: 'HN' },
  { id: 97, name: 'Hong Kong', code: 'HK' },
  { id: 98, name: 'Hungary', code: 'HU' },
  { id: 99, name: 'Iceland', code: 'IS' },
  { id: 100, name: 'India', code: 'IN' },
  { id: 101, name: 'Indonesia', code: 'ID' },
  { id: 102, name: 'Iran, Islamic Republic Of', code: 'IR' },
  { id: 103, name: 'Iraq', code: 'IQ' },
  { id: 104, name: 'Ireland', code: 'IE' },
  { id: 105, name: 'Isle of Man', code: 'IM' },
  { id: 106, name: 'Israel', code: 'IL' },
  { id: 107, name: 'Italy', code: 'IT' },
  { id: 108, name: 'Jamaica', code: 'JM' },
  { id: 109, name: 'Japan', code: 'JP' },
  { id: 110, name: 'Jersey', code: 'JE' },
  { id: 111, name: 'Jordan', code: 'JO' },
  { id: 112, name: 'Kazakhstan', code: 'KZ' },
  { id: 113, name: 'Kenya', code: 'KE' },
  { id: 114, name: 'Kiribati', code: 'KI' },
  { id: 115, name: "Korea, Democratic People'S Republic of", code: 'KP' },
  { id: 116, name: 'Korea, Republic of', code: 'KR' },
  { id: 117, name: 'Kuwait', code: 'KW' },
  { id: 118, name: 'Kyrgyzstan', code: 'KG' },
  { id: 119, name: "Lao People'S Democratic Republic", code: 'LA' },
  { id: 120, name: 'Latvia', code: 'LV' },
  { id: 121, name: 'Lebanon', code: 'LB' },
  { id: 122, name: 'Lesotho', code: 'LS' },
  { id: 123, name: 'Liberia', code: 'LR' },
  { id: 124, name: 'Libyan Arab Jamahiriya', code: 'LY' },
  { id: 125, name: 'Liechtenstein', code: 'LI' },
  { id: 126, name: 'Lithuania', code: 'LT' },
  { id: 127, name: 'Luxembourg', code: 'LU' },
  { id: 128, name: 'Macao', code: 'MO' },
  { id: 129, name: 'Macedonia, The Former Yugoslav Republic of', code: 'MK' },
  { id: 130, name: 'Madagascar', code: 'MG' },
  { id: 131, name: 'Malawi', code: 'MW' },
  { id: 132, name: 'Malaysia', code: 'MY' },
  { id: 133, name: 'Maldives', code: 'MV' },
  { id: 134, name: 'Mali', code: 'ML' },
  { id: 135, name: 'Malta', code: 'MT' },
  { id: 136, name: 'Marshall Islands', code: 'MH' },
  { id: 137, name: 'Martinique', code: 'MQ' },
  { id: 138, name: 'Mauritania', code: 'MR' },
  { id: 139, name: 'Mauritius', code: 'MU' },
  { id: 140, name: 'Mayotte', code: 'YT' },
  { id: 141, name: 'Mexico', code: 'MX' },
  { id: 142, name: 'Micronesia, Federated States of', code: 'FM' },
  { id: 143, name: 'Moldova, Republic of', code: 'MD' },
  { id: 144, name: 'Monaco', code: 'MC' },
  { id: 145, name: 'Mongolia', code: 'MN' },
  { id: 146, name: 'Montserrat', code: 'MS' },
  { id: 147, name: 'Morocco', code: 'MA' },
  { id: 148, name: 'Mozambique', code: 'MZ' },
  { id: 149, name: 'Myanmar', code: 'MM' },
  { id: 150, name: 'Namibia', code: 'NA' },
  { id: 151, name: 'Nauru', code: 'NR' },
  { id: 152, name: 'Nepal', code: 'NP' },
  { id: 153, name: 'Netherlands', code: 'NL' },
  { id: 154, name: 'Netherlands Antilles', code: 'AN' },
  { id: 155, name: 'New Caledonia', code: 'NC' },
  { id: 156, name: 'New Zealand', code: 'NZ' },
  { id: 157, name: 'Nicaragua', code: 'NI' },
  { id: 158, name: 'Niger', code: 'NE' },
  { id: 159, name: 'Nigeria', code: 'NG' },
  { id: 160, name: 'Niue', code: 'NU' },
  { id: 161, name: 'Norfolk Island', code: 'NF' },
  { id: 162, name: 'Northern Mariana Islands', code: 'MP' },
  { id: 163, name: 'Norway', code: 'NO' },
  { id: 164, name: 'Oman', code: 'OM' },
  { id: 165, name: 'Pakistan', code: 'PK' },
  { id: 166, name: 'Palau', code: 'PW' },
  { id: 167, name: 'Palestinian Territory, Occupied', code: 'PS' },
  { id: 168, name: 'Panama', code: 'PA' },
  { id: 169, name: 'Papua New Guinea', code: 'PG' },
  { id: 170, name: 'Paraguay', code: 'PY' },
  { id: 171, name: 'Peru', code: 'PE' },
  { id: 172, name: 'Philippines', code: 'PH' },
  { id: 173, name: 'Pitcairn', code: 'PN' },
  { id: 174, name: 'Poland', code: 'PL' },
  { id: 175, name: 'Portugal', code: 'PT' },
  { id: 176, name: 'Puerto Rico', code: 'PR' },
  { id: 177, name: 'Qatar', code: 'QA' },
  { id: 178, name: 'Reunion', code: 'RE' },
  { id: 179, name: 'Romania', code: 'RO' },
  { id: 180, name: 'Russian Federation', code: 'RU' },
  { id: 181, name: 'RWANDA', code: 'RW' },
  { id: 182, name: 'Saint Helena', code: 'SH' },
  { id: 183, name: 'Saint Kitts and Nevis', code: 'KN' },
  { id: 184, name: 'Saint Lucia', code: 'LC' },
  { id: 185, name: 'Saint Pierre and Miquelon', code: 'PM' },
  { id: 186, name: 'Saint Vincent and the Grenadines', code: 'VC' },
  { id: 187, name: 'Samoa', code: 'WS' },
  { id: 188, name: 'San Marino', code: 'SM' },
  { id: 189, name: 'Sao Tome and Principe', code: 'ST' },
  { id: 190, name: 'Saudi Arabia', code: 'SA' },
  { id: 191, name: 'Senegal', code: 'SN' },
  { id: 192, name: 'Serbia and Montenegro', code: 'CS' },
  { id: 193, name: 'Seychelles', code: 'SC' },
  { id: 194, name: 'Sierra Leone', code: 'SL' },
  { id: 195, name: 'Singapore', code: 'SG' },
  { id: 196, name: 'Slovakia', code: 'SK' },
  { id: 197, name: 'Slovenia', code: 'SI' },
  { id: 198, name: 'Solomon Islands', code: 'SB' },
  { id: 199, name: 'Somalia', code: 'SO' },
  { id: 200, name: 'South Africa', code: 'ZA' },
  { id: 201, name: 'South Georgia and the South Sandwich Islands', code: 'GS' },
  { id: 202, name: 'Spain', code: 'ES' },
  { id: 203, name: 'Sri Lanka', code: 'LK' },
  { id: 204, name: 'Sudan', code: 'SD' },
  { id: 205, name: 'Suriname', code: 'SR' },
  { id: 206, name: 'Svalbard and Jan Mayen', code: 'SJ' },
  { id: 207, name: 'Swaziland', code: 'SZ' },
  { id: 208, name: 'Sweden', code: 'SE' },
  { id: 209, name: 'Switzerland', code: 'CH' },
  { id: 210, name: 'Syrian Arab Republic', code: 'SY' },
  { id: 211, name: 'Taiwan, Province of China', code: 'TW' },
  { id: 212, name: 'Tajikistan', code: 'TJ' },
  { id: 213, name: 'Tanzania, United Republic of', code: 'TZ' },
  { id: 214, name: 'Thailand', code: 'TH' },
  { id: 215, name: 'Timor-Leste', code: 'TL' },
  { id: 216, name: 'Togo', code: 'TG' },
  { id: 217, name: 'Tokelau', code: 'TK' },
  { id: 218, name: 'Tonga', code: 'TO' },
  { id: 219, name: 'Trinidad and Tobago', code: 'TT' },
  { id: 220, name: 'Tunisia', code: 'TN' },
  { id: 221, name: 'Turkey', code: 'TR' },
  { id: 222, name: 'Turkmenistan', code: 'TM' },
  { id: 223, name: 'Turks and Caicos Islands', code: 'TC' },
  { id: 224, name: 'Tuvalu', code: 'TV' },
  { id: 225, name: 'Uganda', code: 'UG' },
  { id: 226, name: 'Ukraine', code: 'UA' },
  { id: 227, name: 'United Arab Emirates', code: 'AE' },
  { id: 228, name: 'United Kingdom', code: 'GB' },
  { id: 229, name: 'United States', code: 'US' },
  { id: 230, name: 'United States Minor Outlying Islands', code: 'UM' },
  { id: 231, name: 'Uruguay', code: 'UY' },
  { id: 232, name: 'Uzbekistan', code: 'UZ' },
  { id: 233, name: 'Vanuatu', code: 'VU' },
  { id: 234, name: 'Venezuela', code: 'VE' },
  { id: 235, name: 'Viet Nam', code: 'VN' },
  { id: 236, name: 'Virgin Islands, British', code: 'VG' },
  { id: 237, name: 'Virgin Islands, U.S.', code: 'VI' },
  { id: 238, name: 'Wallis and Futuna', code: 'WF' },
  { id: 239, name: 'Western Sahara', code: 'EH' },
  { id: 240, name: 'Yemen', code: 'YE' },
  { id: 241, name: 'Zambia', code: 'ZM' },
  { id: 242, name: 'Zimbabwe', code: 'ZW' },
];

const SiteStatus = [
  {
    id: 0,
    name: 'In Buildout',
  },
  {
    id: 1,
    name: 'Integrated',
  },
  {
    id: 2,
    name: 'Dismantled',
  },
  {
    id: 3,
    name: 'Commercially Launched',
  },
];

const StructureType = [
  {
    id: 0,
    name: 'Self Support',
  },
  {
    id: 1,
    name: 'Monopole',
  },
  {
    id: 2,
    name: 'Guyed Tower',
  },
  {
    id: 3,
    name: 'Stealth Tower',
  },
];

const NDSSNPM = [
  {
    id: 0,
    name: 'David Taylor',
  },
  {
    id: 1,
    name: 'Sara Miller',
  },
  {
    id: 2,
    name: 'Olivia Thomas',
  },
  {
    id: 3,
    name: 'Max Harris',
  },
  {
    id: 4,
    name: 'Jamie Anderson',
  },
  {
    id: 5,
    name: 'Eva Wilson',
  },
  {
    id: 6,
    name: 'Amy Clark',
  },
  {
    id: 7,
    name: 'Zoe Jackson',
  },
];

const COACPowerSource = [
  {
    id: 0,
    name: 'Commercial',
  },
  {
    id: 1,
    name: 'In-house',
  },
];

const BHCFNBackhaulSolution = [
  {
    id: 0,
    name: 'DS3',
  },
  {
    id: 1,
    name: 'Fiber',
  },
  {
    id: 2,
    name: 'Microwave',
  },
];

const PowerInverterInstalled = [
  {
    id: 0,
    name: 'Yes',
  },
  {
    id: 1,
    name: 'No',
  },
];

const FireHazard = [
  {
    id: 0,
    name: 'Yes',
  },
  {
    id: 1,
    name: 'No',
  },
];

// Initial values for the system defined fields
const systemDefinedInitialValues = {
  locationID: '',
  latitude: null,
  longitude: null,
  state: '',
  city: '',
  address: '',
  region: '',
  fieldEngineer: '',
  locationType: '',
  locationManager: '',
};

const systemDefinedValidationSchema = Yup.object().shape({
  locationID: Yup.string().required('Location ID is required').max(20),
  latitude: Yup.number()
    .required('Latitude is required')
    .min(-90, 'Latitude must be greater than or equal to -90')
    .max(90, 'Latitude must be less than or equal to 90'),
  longitude: Yup.number()
    .required('Longitude is required')
    .min(-180, 'Longitude must be greater than or equal to -180')
    .max(180, 'Longitude must be less than or equal to 180'),
});

const userDefinedInitialValues = {
  siteAccessCombo: '',
  siteDrivingDirections: '',
  rfProposedRadHeight: '',
  CoUtilityCompanyName: '',
  NdUtilityAccountNumber: '',
  NdUtilityPhone: '',
  CoZoningJurisdiction: '',
  CoZoningNotes: '',
  submit: null,
};

type FieldRefs = {
  locationID: RefObject<HTMLInputElement>;
  latitude: RefObject<HTMLInputElement>;
  longitude: RefObject<HTMLInputElement>;
};

const userDefinedValidationSchema = Yup.object({
  siteAccessCombo: Yup.string().max(500),
  siteDrivingDirections: Yup.string().max(500),
  rfProposedRadHeight: Yup.string().max(500),
  CoUtilityCompanyName: Yup.string().max(500),
  NdUtilityAccountNumber: Yup.string().max(500),
  NdUtilityPhone: Yup.string().max(500),
  CoZoningJurisdiction: Yup.string().max(500),
  CoZoningNotes: Yup.string().max(500),
});
interface FormikValuesExtended extends FormikValues {
  [key: string]: any;
}
const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const loading = useLoadingDelay();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const theme = useTheme();
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const locationIDRef = useRef<HTMLInputElement>(null);
  const latitudeRef = useRef<HTMLInputElement>(null);
  const longitudeRef = useRef<HTMLInputElement>(null);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const [selectedCity, setSelectedCity] = useState<string[]>([]);
  const [selectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string[]>([]);
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);
  const [onEmptySave, setOnEmptySave] = useState<boolean>(false);
  const [emptyFields, setEmptyFields] = React.useState<string[]>([]);
  const [filledFields, setFilledFields] = useState<string[]>([]);
  const [emptyUserDefinedFields, setEmptyUserDefinedFields] = useState<string[]>([]);
  const [filledUserDefinedFields, setFilledUserDefinedFields] = useState<string[]>([]);
  const hasEmptyFields = emptyFields.length > 0 || emptyUserDefinedFields.length > 0;
  console.log('hasEmptyFields', hasEmptyFields);
  const [systemDefinedFields, setSystemDefinedFields] = useState([
    {
      label: 'Location ID',
      value: '',
      required: true,
      name: 'locationID',
      hintText: 'Reference code to identify a location',
    },
    {
      label: 'Latitude',
      value: null,
      required: true,
      name: 'latitude',
      hintText: 'Decimal field range: -90.0000 to 90.0000',
      type: 'number',
    },
    {
      label: 'Longitude',
      value: null,
      required: true,
      name: 'longitude',
      hintText: 'Decimal field range: -180.0000 to 180.0000',
      type: 'number',
    },
    {
      label: 'Address',
      value: '',
      required: false,
      name: 'address',
      hintText: 'Address of the location to be created',
    },
    {
      label: 'State',
      value: '',
      required: false,
      name: 'state',
      options: State.map((type) => type.name), // Use the stateOptions array here
      hintText: 'State of the location to be created',
    },
    {
      label: 'City',
      value: '',
      required: false,
      name: 'city',
      options: City.map((type) => type.name),
      freeSolo: true,
      hintText: 'City of the location to be created',
    },
    {
      label: 'Region',
      value: '',
      required: false,
      name: 'region',
      options: Region.map((type) => type.name),
      hintText: 'Region of the location to be created',
    },
    {
      label: 'Field Engineer',
      value: '',
      required: false,
      name: 'fieldEngineer',
      options: FieldEngineer.map((type) => type.name),
      hintText: 'The person responsible for location operations',
    },
    {
      label: 'Location Type',
      value: '',
      required: false,
      name: 'locationType',
      options: LocationType.map((type) => type.name),
      hintText: 'Type of the location to be created',
    },
    {
      label: 'Location Manager',
      value: '',
      required: false,
      name: 'locationManager',
      options: LocationManager.map((type) => type.name),
      hintText: 'The person authorized to manage a location',
    },
  ]);
  const [userDefinedFields, setUserDefinedFields] = useState([
    {
      label: 'County',
      value: '',
      required: false,
      name: 'county',
    },
    {
      label: 'Country',
      value: '',
      required: true,
      name: 'country',
      options: Country.map((type) => type.name),
    },
    {
      label: 'Site Status',
      value: '',
      required: true,
      name: 'siteStatus',
      options: SiteStatus.map((type) => type.name),
    },
    {
      label: 'Site Name',
      value: '',
      required: false,
      name: 'siteName',
    },
    {
      label: 'Structure Type',
      value: '',
      required: true,
      name: 'structureType',
      options: StructureType.map((type) => type.name),
    },
    {
      label: 'Tower Owner',
      value: '',
      required: false,
      name: 'rFTowerOwner',
    },
    {
      label: 'Asset Site Number',
      value: '',
      required: false,
      name: 'rFAssetSiteNumber',
    },
    // {
    //   label: 'ND-SSN PM',
    //   value: '',
    //   required: false,
    //   name: 'nDSSNPM',
    //   options: NDSSNPM.map((type) => type.name),
    // },
    // {
    //   label: 'TWR CO-PM',
    //   value: '',
    //   required: false,
    //   name: 'tWRCOPM',
    // },
    // {
    //   label: 'TWR CO-CM',
    //   value: '',
    //   required: false,
    //   name: 'tWRCOCM',
    // },
    {
      label: 'Structure Height (ft)',
      value: '',
      required: true,
      name: 'structureHeight',
    },
    {
      label: 'Antenna Panel Count',
      value: '',
      required: true,
      name: 'rFAntennaPanelCount',
    },
    {
      label: 'Mounting Bracket Azimuth',
      value: '',
      required: false,
      name: 'rFMountingBracketAzimuth',
    },
    {
      label: 'Sector Azimuth for Physical Antenna Face',
      value: '',
      required: false,
      name: 'rFPhysicalAntennaFace',
      type: 'number',
    },
    {
      label: 'Notes',
      value: '',
      required: false,
      name: 'notes',
    },
    {
      label: 'Proposed RAD',
      value: '',
      required: false,
      name: 'mWProposedRAD',
    },
    {
      label: 'Dish Size',
      value: '',
      required: false,
      name: 'mWDishSize',
    },
    {
      label: 'Approved RAD Height',
      value: '',
      required: false,
      name: 'tWRCOApprovedRADHeight',
    },
    {
      label: 'AC Power Source',
      value: '',
      required: false,
      name: 'cOACPowerSource',
      options: COACPowerSource.map((type) => type.name),
    },
    {
      label: 'Zoning Contact Number',
      value: '',
      required: false,
      name: 'cOZoningContactNumber',
    },
    {
      label: 'Zoning Contact Name',
      value: '',
      required: false,
      name: 'cOZoningContactName',
    },
    {
      label: 'BH-CFN-Backhaul Solution (Fiber, DS3 or Microwave)',
      value: '',
      required: false,
      name: 'bHCFNBackhaulSolution',
      options: BHCFNBackhaulSolution.map((type) => type.name),
    },
    {
      label: 'Power Inverter Installed',
      value: '',
      required: false,
      name: 'powerInverterInstalled',
      options: PowerInverterInstalled.map((type) => type.name),
    },
    {
      label: 'Fire Hazard',
      value: '',
      required: false,
      name: 'fireHazard',
      options: FireHazard.map((type) => type.name),
    },
    {
      label: 'Site Access Combo',
      value: '',
      required: false,
      name: 'siteAccessCombo',
      maxLength: 500, // Add maxLength if needed
    },
    {
      label: 'Site Driving Directions',
      value: '',
      required: false,
      name: 'siteDrivingDirections',
      maxLength: 500,
    },
    {
      label: 'Proposed RAD Height',
      value: '',
      required: false,
      name: 'rfProposedRadHeight',
      maxLength: 500,
    },
    {
      label: 'Utility Company Name',
      value: '',
      required: false,
      name: 'CoUtilityCompanyName',
      maxLength: 500,
    },
    {
      label: 'Utility Account Number',
      value: '',
      required: false,
      name: 'NdUtilityAccountNumber',
      maxLength: 500,
    },
    {
      label: 'Utility Phone/Email',
      value: '',
      required: false,
      name: 'NdUtilityPhone',
      maxLength: 500,
    },
    {
      label: 'Zoning Jurisdiction',
      value: '',
      required: false,
      name: 'CoZoningJurisdiction',
      maxLength: 500,
    },
    {
      label: 'Zoning Notes',
      value: '',
      required: false,
      name: 'CoZoningNotes',
      maxLength: 500,
    },
  ]);

  const handleCreateAnother = () => {
    handleDialogClose();
    window.location.reload();
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && inputValue && !City.some((city) => city.name === inputValue)) {
      City.push({ id: City.length, name: inputValue });
      setSelectedCity([inputValue]);
      setInputValue('');
    }
  };

  const handleInputChange = (_event: React.ChangeEvent<{}>, newInputValue: string) => {
    setInputValue(newInputValue);
  };

  const handleClearInput = () => {
    setInputValue('');
    setSelectedCity([]);
  };

  const handleYesOnCancel = () => {
    // showSnackbar('error', 'User information has been discarded!');
    router.push(paths.dashboard.tickets.index);
  };

  const handleCancelDialogOpen = () => {
    setCancelDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleOnOK = () => {
    handleDialogClose();
    router.push(paths.dashboard.tickets.details.index);
  };
  const setAllFieldsTouched = (fields: any, formikInstance: any) => {
    const touchedFields = fields.reduce(
      (acc: any, field: any) => ({
        ...acc,
        [field.name]: true,
      }),
      {}
    );
    formikInstance.setTouched(touchedFields);
  };
  const handleFieldFilled = (label: string, isUserDefined: boolean) => {
    if (isUserDefined) {
      setEmptyUserDefinedFields((prevEmptyFields) =>
        prevEmptyFields.filter((field) => field !== label)
      );
      setFilledUserDefinedFields((prevFilledFields) => [...prevFilledFields, label]);
    } else {
      setEmptyFields((prevEmptyFields) => prevEmptyFields.filter((field) => field !== label));
      setFilledFields((prevFilledFields) => [...prevFilledFields, label]);
    }
  };
  const handleEnterPress =
    (label: string, value: any, index: number, isUserDefined: boolean) =>
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        if (value) {
          handleFieldFilled(label, isUserDefined);
          let fieldsArray = isUserDefined ? userDefinedFields : systemDefinedFields;
          if (isUserDefined) {
            const updatedFields = [...userDefinedFields];

            updatedFields[index].value = value;
            setUserDefinedFields(updatedFields);
          } else {
            const updatedFields = [...systemDefinedFields];
            updatedFields[index].value = value;
            setSystemDefinedFields(updatedFields);
          }

          let nextEmptyIndex = fieldsArray.findIndex(
            (field, i) =>
              i > index &&
              (!field.value || (typeof field.value === 'string' && field.value.trim() === ''))
          );

          // If it's systemDefinedFields and there's no next empty field in the current array,
          // look for the first empty field in userDefinedFields.
          if (nextEmptyIndex === -1 && !isUserDefined) {
            fieldsArray = userDefinedFields;
            nextEmptyIndex = fieldsArray.findIndex(
              (field) => !field.value || field.value?.trim() === ''
            );
            isUserDefined = true;
          }

          if (nextEmptyIndex !== -1) {
            const nextEmptyField = fieldsArray[nextEmptyIndex];
            const nextEmptyFieldName = nextEmptyField.name;

            setTimeout(() => {
              const nextFieldInput = document.getElementsByName(nextEmptyFieldName)[0];
              if (nextFieldInput) {
                nextFieldInput.focus();
              }
            }, 0);
          }
        } else {
          // If value does not exist, set the updated array values
          if (isUserDefined) {
            const updatedFields = [...userDefinedFields];

            updatedFields[index].value = value;
            setUserDefinedFields(updatedFields);
          } else {
            const updatedFields = [...systemDefinedFields];
            updatedFields[index].value = value;
            setSystemDefinedFields(updatedFields);
          }
          // If value does not exist, remove the last index from the filled fields array
          if (isUserDefined) {
            setFilledUserDefinedFields((prevFilledFields) => {
              if (prevFilledFields.length > 0) {
                return prevFilledFields.slice(0, prevFilledFields.length - 1);
              }
              return prevFilledFields;
            });
          } else {
            setFilledFields((prevFilledFields) => {
              if (prevFilledFields.length > 0) {
                return prevFilledFields.slice(0, prevFilledFields.length - 1);
              }
              return prevFilledFields;
            });
          }
        }
      }
    };

  const handleFieldBlur = (label: string, value: any, index: number, isUserDefined: boolean) => {
    if (value) {
      handleFieldFilled(label, isUserDefined);
      if (isUserDefined) {
        const updatedFields = [...userDefinedFields];

        updatedFields[index].value = value;
        setUserDefinedFields(updatedFields);
      } else {
        const updatedFields = [...systemDefinedFields];
        updatedFields[index].value = value;
        setSystemDefinedFields(updatedFields);
      }
    } else {
      // If value does not exist, set the updated array values
      if (isUserDefined) {
        const updatedFields = [...userDefinedFields];

        updatedFields[index].value = value;
        setUserDefinedFields(updatedFields);
      } else {
        const updatedFields = [...systemDefinedFields];
        updatedFields[index].value = value;
        setSystemDefinedFields(updatedFields);
      }
      // If value does not exist, remove the last index from the filled fields array
      if (isUserDefined) {
        setFilledUserDefinedFields((prevFilledFields) => {
          if (prevFilledFields.length > 0) {
            return prevFilledFields.slice(0, prevFilledFields.length - 1);
          }
          return prevFilledFields;
        });
      } else {
        setFilledFields((prevFilledFields) => {
          if (prevFilledFields.length > 0) {
            return prevFilledFields.slice(0, prevFilledFields.length - 1);
          }
          return prevFilledFields;
        });
      }
    }
  };

  const handleCreate = () => {
    if (hasEmptyFields) {
      console.log('Some required fields are still empty.');

      // Mark empty fields as touched to show validation errors
      setAllFieldsTouched(systemDefinedFields, formikSystemDefined);
      setAllFieldsTouched(userDefinedFields, formikUserDefined);

      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
      setDialogOpen(true);
      console.log('All required fields are filled. Proceeding to save.');
    }
  };

  const onSubmit = async (values: any, helpers: FormikHelpers<any>) => {
    return;
  };
  const formikSystemDefined = useFormik({
    initialValues: systemDefinedInitialValues,
    validationSchema: systemDefinedValidationSchema,
    onSubmit,
  });

  const formikUserDefined = useFormik({
    initialValues: userDefinedInitialValues,
    validationSchema: userDefinedValidationSchema,
    onSubmit,
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();

      if (selectedAssignee.length < 5 && !selectedAssignee.includes(inputValue.trim())) {
        setSelectedAssignee((prevAssignee) => [...prevAssignee, inputValue.trim()]);
        setInputValue('');
      }
    }
  };

  const handleDelete = (index: number) => {
    const newAssignee = [...selectedAssignee];
    newAssignee.splice(index, 1);
    setSelectedAssignee(newAssignee);
  };

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const [openDrawer, setOpenDrawer] = React.useState(false);
  const [selectedLocations, setSelectedLocations] = React.useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');

  const locationDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const locationDrawerClose = () => {
    setOpenDrawer(false);
  };

  const [locationList, setLocationList] = useState([
    'CAN182',
    'APP183',
    'EDM188',
    'GUR199',
    'ARD189',
    'ISS143',
    'PHO150',
    'BEA168',
  ]);

  const checkLocationData = () => {
    if (selectedRows?.length < 1) {
      setSelectedLocations(false);
      setLocationInputValue('');
    } else {
      setSelectedLocations(true);
      setLocationInputValue(selectedRows?.length + ' location(s) selected');
    }
  };

  const [recurrenceList, setRecurrenceList] = useState([
    'None',
    'Daily',
    'Weekly',
    'Monthly',
    'Custom',
  ]);

  const [weekToggled, setWeekToggled] = React.useState('10');
  const [showDays, setShowDays] = React.useState(false);
  const [recurrenceInputValue, setRecurrenceInputValue] = useState('');

  const handleWeekChange = (event: SelectChangeEvent) => {
    setWeekToggled(event.target.value as string);
    if (event.target.value == '20') {
      setShowDays(true);
    } else {
      setShowDays(false);
    }
  };

  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const dataGridStylesListView = {
    '& .MuiDataGrid-cell .MuiBox-root': {
      backgroundColor: 'transparent',
    },
    '& .edited-cell': {
      backgroundColor: '#EDFCF2',
    },
  };

  const checkRecurrenceData = () => {
    setRecurrenceInputValue('Daily from 16/09/2024 to 10/10/2024, 2 occurrences');
  };

  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);

  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [showAllRows, setShowAllRows] = React.useState(true);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null

  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [
      // {
      //   id: 1,
      //   field: 'locationType',
      //   operator: 'contains',
      //   value: 'Greenfield',
      // },
    ],
  });

  const [locationRowsAssign, setLocationRowsAssign] = React.useState(locationRows);
  const showPaginationLocationAssign = locationRowsAssign.length >= 100; // Determine if pagination should be shown

  const handleClose = () => {
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const clearSelectionClose = () => {
    setSelectedRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map((row) => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
  };

  // Inside your CustomToolbar component
  const handleShowSelected = () => {
    // Logic to show only selected rows
    setFilterModel({ items: [] });
    setShowAllRows(false);
    handleClose(); // Assuming this is to close the menu
  };

  const handleShowAll = () => {
    // Logic to show all rows
    setShowAllRows(true);
    handleClose(); // Assuming this is to close the menu
  };

  const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
      padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
      padding: theme.spacing(1),
    },
  }));

  const [openBootstrapDialog, setOpenBootstrapDialog] = React.useState(false);

  const bootstrapDialogOpen = () => {
    setOpenBootstrapDialog(true);
  };
  const bootstrapDialogClose = () => {
    setOpenBootstrapDialog(false);
  };

  const [editedCells, setEditedCells] = React.useState<EditedCells>({});

  const renderOptionForAutoComplete = ({ key, ...props }: any, id: any) => {
    const colorNum: string = props.id;
    const lastChar: any = colorNum.substring(colorNum.length - 1);
    const intoNum: any = Number(lastChar);

    return (
      <li
        key={key}
        {...props}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
        >
          <Avatar
            sx={{
              width: 24,
              height: 24,
              backgroundColor:
                avatarBackgroundColors.find((color) => color.id === intoNum)?.color || '#FFFFFF',
            }}
          >
            {generateAvatarInitials(key)}
          </Avatar>
          <Typography variant="body2">{key}</Typography>
        </Stack>
      </li>
    );
  };

  const renderEditInputCell: GridColDef['renderCell'] = (params) => {
    // return <CustomEditComponent {...params} />;
    return (
      <CustomAssigneeEditComponent
        {...params} // Pass down all the parameters to the custom edit component
        assignedRows={locationRowsAssign}
        setAssignedRows={setLocationRowsAssign}
        setEditedCells={setEditedCells}
        rowDataset={locationRows}
        avatarBackgroundColors={avatarBackgroundColors}
      />
    );
  };

  const validateDateFormat = (value: string) => {
    const regexMMDDYYYY = /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
    const regexDDMMYYYY = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    return regexMMDDYYYY.test(value) || regexDDMMYYYY.test(value);
  };

  const assignLocationColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 120,
      maxWidth: 160,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Location ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                },
              }}
            >
              <NextLink href={paths.dashboard.locations.summary.index}>{params.value}</NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Location Type',
      minWidth: 200,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Location Type
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                City
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                State
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Region
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'assignee',
      headerName: 'Assignee(s)',
      minWidth: 230,
      flex: 0.1,
      editable: true,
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
                Assignee(s)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          <Box>
            <Stack
              direction="row"
              gap={0.5}
              alignItems="center"
              sx={{
                '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                  width: 24,
                  height: 24,
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
                    >
                      <Avatar
                        sx={{
                          width: 24,
                          height: 24,
                          marginRight: '0 !important',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                    </div>
                  ))}
                </AvatarGroup>
              ) : params.value && params.value.length === 1 ? ( // Check if params.value is truthy and non-empty
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar
                    sx={{
                      width: 24,
                      height: 24,
                      mr: 1,
                      backgroundColor:
                        avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                        '#F9EBB2',
                    }}
                  >
                    {generateAvatarInitials(params.value)}
                  </Avatar>
                  {params.value}
                </div>
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Please Select
                </Typography>
              )}
            </Stack>
          </Box>
        </>
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assignee: newValue };
      },
    },
    {
      field: 'plannedDate',
      headerName: 'Planned Date',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      editable: true,
      type: 'date',
      pastedValueParser: (value, params) => {
        return validateDateFormat(value) ? new Date(value) : params.value;
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Planned Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        const isEdited = editedCells[params.id]?.plannedDate;
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%',
                  height: '100%',
                  backgroundColor: isEdited ? '#EDFCF2' : 'inherit', // Light green if edited
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Box>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <TextField
          type="date"
          sx={{ '& .MuiInputBase-input': { paddingTop: '16px', paddingBottom: '16px' } }}
          value={params.value ? formatCustomCompleteDate(params.value, storedDateFormat) : ''}
          onChange={(e) => {
            const newValue = e.target.value ? new Date(e.target.value) : null;
            params.row[params.field] = newValue;

            const updatedRowAssign = locationRowsAssign.map((item) => {
              if (item.id === params.id) {
                return params.row; // Replace the object with the updated row where id matches
              } else {
                return item; // Keep the other objects unchanged
              }
            });

            setLocationRowsAssign(updatedRowAssign);

            params.api.setEditCellValue(
              {
                id: params.id,
                field: params.field,
                value: newValue,
              },
              e
            );

            // Track the edited state
            setEditedCells((prev) => ({
              ...prev,
              [params.id as string]: {
                ...prev[params.id as string],
                [params.field]: true,
              },
            }));

            params.api.stopCellEditMode({ id: params.id, field: params.field }); // Close the editor after selecting
          }}
          fullWidth
        />
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 120,
      flex: 0.1,
      editable: true,
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'High':
            color = 'warning';
            break;
          case 'Medium':
            color = 'primary';
            break;
          case 'Low':
            color = 'info';
            break;
          case 'Critical':
            color = 'error';
            break;
          default:
            color = 'secondary';
        }

        return (
          <Box
            sx={{
              padding: '4px',
              borderRadius: '4px',
              lineHeight: '44px',
            }}
          >
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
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
                {params.value}
              </SeverityPill>
            )}
          </Box>
        );
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Priority
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value}
          sx={{ '& .MuiTypography-root': { fontSize: '14px' } }}
          onChange={(e) => {
            const newValue = e.target.value;
            params.row[params.field] = newValue;

            const updatedRowAssign = locationRowsAssign.map((item) => {
              if (item.id === params.id) {
                return params.row; // Replace the object with the updated row where id matches
              } else {
                return item; // Keep the other objects unchanged
              }
            });

            setLocationRowsAssign(updatedRowAssign);

            params.api.setEditCellValue(
              {
                id: params.id,
                field: params.field,
                value: newValue,
              },
              e
            );

            // Track the edited state
            setEditedCells((prev) => ({
              ...prev,
              [params.id as string]: {
                ...prev[params.id as string],
                [params.field]: true,
              },
            }));

            params.api.stopCellEditMode({ id: params.id, field: params.field }); // Close the editor after selecting
            // Apply a temporary style to indicate that the cell was edited
            const cell = params.api.getCellElement(params.id, params.field);
            if (cell) {
              cell.style.backgroundColor = '#EDFCF2'; // Light green to indicate edit
            }
          }}
          renderValue={(selected) => <Typography>{selected}</Typography>}
          fullWidth
        >
          {['Critical', 'High', 'Medium', 'Low'].map((priority) => (
            <MenuItem
              key={priority}
              value={priority}
            >
              <Typography sx={{ fontSize: '14px' }}>{priority}</Typography>
            </MenuItem>
          ))}
        </Select>
      ),
    },
  ];

  const projectsList = [
    { label: '5G RAN Deployment' },
    { label: 'Capacity Enhancement' },
    { label: 'Asset Audit' },
    { label: 'Fiber Deployment' },
    { label: 'EV Charger Deployment' },
    { label: 'Power System Upgrade' },
    { label: 'Antenna Installation' },
  ];

  const priorityList = [
    { label: 'Critical' },
    { label: 'High' },
    { label: 'Medium' },
    { label: 'Low' },
  ];

  const users = [
    { id: 1, name: 'David Taylor' },
    { id: 2, name: 'Mark Cooper' },
    { id: 3, name: 'Simon Moore' },
    { id: 4, name: 'Eva Wilson' },
    { id: 5, name: 'Zoe Jackson' },
    { id: 6, name: 'Grace Russell' },
    { id: 7, name: 'Jamie Anderson' },
    { id: 8, name: 'Max Harris' },
    { id: 9, name: 'Sophia Bailey' },
    { id: 10, name: 'Olivia Thomas' },
    { id: 11, name: 'James Brooks' },
  ];

  const [assigneeCount, setAssigneeCount] = React.useState<any | null>([users[0]]);

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any): string => {
    if (Array.isArray(name)) {
      // Handle array of names
      return name
        .map((item: any) => {
          if (Array.isArray(item)) {
            // Handle nested arrays
            return generateAvatarInitials(item); // Recursively call generateAvatarInitials
          } else if (typeof item === 'string') {
            const nameParts = item.split(' ');
            return nameParts
              .map((part: any) => (part.trim() ? part[0].toUpperCase() : ''))
              .join('');
          }
          return '';
        })
        .join('');
    } else if (typeof name === 'string') {
      // Handle single string name
      const nameParts = name.split(' ');
      return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
  };

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography>{option.name}</Typography>
      </Stack>
    </li>
  );

  useEffect(() => {
    const initialColors = colorRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.tickets.index}
                    variant="h2"
                  >
                    Tickets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Ticket
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={true}
          subTitle="Select the desired ticket type and form to proceed with ticket creation"
        />
      );
    }
    const emptySystemDefinedFields = systemDefinedFields
      .filter(
        (field) =>
          (field.value === '' || field.value === null || field.value === undefined) &&
          field.required
      ) // Filter based on both conditions
      .map((field) => field.label); // Map each filtered field to its label

    setEmptyFields(emptySystemDefinedFields);
    console.log('emptyLocationFields', emptySystemDefinedFields);
    const emptyUserFields = userDefinedFields
      .filter(
        (field) =>
          (field.value === '' || field.value === null || field.value === undefined) &&
          field.required
      )
      .map((field) => field.label);
    setEmptyUserDefinedFields(emptyUserFields);
    console.log('emptyUserFields', emptyUserFields);
    if (hasEmptyFields && onEmptySave) {
      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
    }
  }, [
    isMounted,
    setComponent,
    hasEmptyFields,
    onEmptySave,
    systemDefinedFields,
    userDefinedFields,
  ]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          paddingTop: '8px',
          top: '76px',
          zIndex: (theme) => theme.zIndex.appBar,
        })}
      />
      <Grid
        container
        mt={2}
      >
        <Grid
          xl={12}
          lg={12}
          xs={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
              <Grid
                container
                spacing={2}
              >
                <Stack
                  width="100%"
                  flexDirection={'row'}
                >
                  <Grid
                    xs={4}
                    md={4}
                  >
                    <Stack spacing={2}>
                      <Autocomplete
                        id="template"
                        fullWidth
                        options={Template.map((type) => type.name).concat(selectedTemplate)}
                        onChange={(_, newValue) =>
                          setSelectedTemplate([(newValue ?? '') as string])
                        }
                        value={selectedTemplate[0]}
                        filterSelectedOptions
                        sx={{
                          '& .MuiFilledInput-root': {
                            pt: 1,
                            pb: 0,
                          },
                          '& .MuiInputBase-input': { marginTop: '8px' },
                        }}
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            label="Ticket Type"
                          />
                        )}
                        renderTags={(value) =>
                          value.map((option, index) => (
                            <Chip
                              key={index}
                              label={option}
                              onDelete={() => {
                                const newValues = [...selectedTemplate];
                                newValues.splice(index, 1);
                                setSelectedTemplate(newValues);
                              }}
                              size="small"
                              sx={{ paddingLeft: '16px' }}
                            />
                          ))
                        }
                      />
                    </Stack>
                  </Grid>
                  <Grid
                    xs={4}
                    md={4}
                  >
                    <Stack spacing={2}>
                      <Autocomplete
                        id="ticketform"
                        fullWidth
                        disabled={selectedTemplate.length <= 0 || selectedTemplate[0] == ''}
                        options={TicketForm.map((type) => type.name).concat(selectedTicketForm)}
                        onChange={(_, newValue) => {
                          setSelectedTicketForm([(newValue ?? '') as string]);
                          console.log('Check Selection ' + selectedTicketForm[0]);
                        }}
                        value={selectedTicketForm[0]}
                        filterSelectedOptions
                        sx={{
                          '& .MuiFilledInput-root': {
                            pt: 1,
                            pb: 0,
                          },
                          '& .MuiInputBase-input': { marginTop: '8px' },
                        }}
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            label="Ticket Form"
                          />
                        )}
                        renderTags={(value) =>
                          value.map((option, index) => (
                            <Chip
                              key={index}
                              label={option}
                              onDelete={() => {
                                const newValues = [...selectedTicketForm];
                                newValues.splice(index, 1);
                                setSelectedTicketForm(newValues);
                              }}
                              size="small"
                              sx={{ paddingLeft: '16px' }}
                            />
                          ))
                        }
                      />
                    </Stack>
                  </Grid>
                </Stack>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {selectedTicketForm[0] != '' && selectedTicketForm.length != 0 && (
        <>
          <Grid
            container
            spacing={2}
          >
            <Grid lg={onEmptySave ? 9 : 12}>
              <Stack
                width="100%"
                flexDirection={'row'}
              >
                <Grid
                  container
                  mt={2}
                  width={'100%'}
                >
                  <Grid
                    xl={12}
                    lg={12}
                    sx={{ margin: '0 auto' }}
                  >
                    <Card>
                      <CardContent sx={{ padding: 2, paddingBottom: '16px !important' }}>
                        <Grid
                          container
                          spacing={2}
                        >
                          <Grid
                            lg={8}
                            md={8}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={52}
                              />
                            ) : (
                              <TextField
                                fullWidth
                                label="Title"
                                defaultValue=""
                                sx={{
                                  flexGrow: 1,
                                  '&.MuiTextField-root .MuiInputBase-root:hover': {
                                    borderColor: 'neutral.200',
                                  },
                                  '& .MuiFormLabel-asterisk': {
                                    color: 'error.main',
                                  },
                                  '& .MuiInputBase-root': {
                                    overflow: 'hidden', // Prevent scrollbar from appearing
                                  },
                                }}
                              />
                            )}
                          </Grid>
                          <Grid
                            lg={4}
                            md={4}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={52}
                              />
                            ) : (
                              <Autocomplete
                                options={projectsList}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="Project"
                                  />
                                )}
                              />
                            )}
                          </Grid>
                          {/* <Grid
                            lg={4}
                            md={4}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={52}
                              />
                            ) : (
                              <Autocomplete
                                options={priorityList}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="Priority"
                                  />
                                )}
                              />
                            )}
                          </Grid>
                          <Grid
                            lg={4}
                            md={4}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={52}
                              />
                            ) : (
                              <LocalizationProvider dateAdapter={AdapterDateFns}>
                                <>
                                  <TextField
                                    fullWidth
                                    name={'plannedDate'}
                                    InputProps={{
                                      inputComponent: () => (
                                        <DatePicker
                                          label={'Planned Date'}
                                          sx={{
                                            width: '100%',
                                            borderColor: 'inherit',
                                          }}
                                        />
                                      ),
                                    }}
                                  />
                                </>
                              </LocalizationProvider>
                            )}
                          </Grid>
                          <Grid
                            lg={4}
                            md={4}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={52}
                              />
                            ) : (
                              <Autocomplete
                                className="selectAssigneeAutocomplete"
                                multiple
                                options={users}
                                sx={{ width: '100%' }}
                                getOptionLabel={(user) => user.name}
                                value={assigneeCount}
                                onChange={(event: any, newValue: any | null) => {
                                  setAssigneeCount(newValue);
                                }}
                                //defaultValue={[users[1], users[2]]}
                                isOptionEqualToValue={(option, value) => option.id === value.id}
                                renderOption={renderOption}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    // label="Assignee"
                                  />
                                )}
                                renderTags={(value, getTagProps) => (
                                  <div
                                    style={{ display: 'flex', alignItems: 'center' }}
                                    className="avatarContainer"
                                  >
                                    {assigneeCount.length > 1 ? (
                                      <AvatarGroup max={6}>
                                        {value.map((user, index) => (
                                          <Tooltip
                                            title={user.name}
                                            key={index}
                                          >
                                            <Avatar
                                              key={index}
                                              sx={{
                                                width: 24,
                                                height: 24,
                                                marginRight: '0 !important',
                                                backgroundColor:
                                                  avatarBackgroundColors.find(
                                                    (color) => color.id === user.id
                                                  )?.color || '#FFFFFF',
                                              }}
                                            >
                                              {generateAvatarInitials(user.name)}
                                            </Avatar>
                                          </Tooltip>
                                        ))}
                                      </AvatarGroup>
                                    ) : (
                                      value.map((user, index) => (
                                        <>
                                          <Stack
                                            mr={2}
                                            flexDirection={'row'}
                                            alignItems={'center'}
                                          >
                                            <Avatar
                                              key={index}
                                              sx={{
                                                width: 24,
                                                height: 24,
                                                marginRight: '6px !important',
                                                backgroundColor:
                                                  avatarBackgroundColors.find(
                                                    (color) => color.id === user.id
                                                  )?.color || '#FFFFFF',
                                              }}
                                            >
                                              {generateAvatarInitials(user.name)}
                                            </Avatar>
                                            {user.name}
                                          </Stack>
                                        </>
                                      ))
                                    )}
                                  </div>
                                )}
                              />
                            )}
                          </Grid> */}
                        </Grid>
                        <Grid
                          container
                          spacing={2}
                          mt={1}
                        >
                          <Grid
                            xl={macSize ? 6 : 4}
                            lg={6}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={52}
                              />
                            ) : (
                              <>
                                <Stack sx={{ position: 'relative' }}>
                                  {selectedLocations && (
                                    <IconButton
                                      onClick={() => {
                                        clearSelectionClose();
                                        setSelectedLocations(false);
                                        setLocationInputValue('');
                                      }}
                                      sx={{
                                        width: '40px',
                                        height: '40px',
                                        position: 'absolute',
                                        right: '34px',
                                        top: '8px',
                                        zIndex: 2,
                                      }}
                                    >
                                      <FontAwesomeIcon
                                        icon={faTimes}
                                        fontSize="18px"
                                      />
                                    </IconButton>
                                  )}
                                  <Stack
                                    sx={{ cursor: 'pointer' }}
                                    onClick={locationDrawerOpen}
                                  >
                                    <Autocomplete
                                      readOnly={true}
                                      sx={{
                                        '& .MuiAutocomplete-endAdornment': {
                                          top: 'calc(50% - 12px)',
                                        },
                                      }}
                                      popupIcon={
                                        <SvgIcon sx={{ width: '22px', height: '22px' }}>
                                          <EastIcon />
                                        </SvgIcon>
                                      }
                                      value={locationInputValue}
                                      options={locationList}
                                      onInputChange={(event, newInputValue) => {
                                        setLocationInputValue(newInputValue);
                                      }}
                                      renderInput={(params) => (
                                        <TextField
                                          {...params}
                                          label="Location"
                                        />
                                      )}
                                    />
                                  </Stack>
                                </Stack>
                              </>
                            )}
                          </Grid>
                        </Grid>
                        <Grid
                          container
                          spacing={2}
                          mt={1}
                        >
                          <Grid
                            xl={macSize ? 6 : 4}
                            lg={6}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={52}
                              />
                            ) : (
                              <Autocomplete
                                value={recurrenceInputValue}
                                disabled={selectedRows?.length < 2 ? false : true}
                                options={recurrenceList}
                                onInputChange={(event, newInputValue) => {
                                  setRecurrenceInputValue(newInputValue);
                                  if (newInputValue === 'Custom') {
                                    bootstrapDialogOpen();
                                  }
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="Recurrence"
                                    helperText="Recurrence applies only to single ticket creation"
                                  />
                                )}
                              />
                            )}
                          </Grid>
                        </Grid>
                        {selectedTicketForm[0] == 'Corrective Maintenance' && (
                          <Grid
                            container
                            spacing={2}
                            mt={1}
                          >
                            <Grid
                              lg={4}
                              md={4}
                            >
                              {loading ? (
                                <Skeleton
                                  width="100%"
                                  height={52}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  label="SLA"
                                  required
                                  defaultValue=""
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                    '& .MuiFormLabel-asterisk': {
                                      color: 'error.main',
                                    },
                                    '& .MuiInputBase-root': {
                                      overflow: 'hidden', // Prevent scrollbar from appearing
                                    },
                                  }}
                                />
                              )}
                            </Grid>
                          </Grid>
                        )}

                        <Grid
                          container
                          spacing={2}
                          mt={1}
                        >
                          <Grid
                            lg={12}
                            md={12}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={300}
                              />
                            ) : (
                              <TextField
                                fullWidth
                                label="Comments"
                                multiline={true}
                                rows={3}
                                sx={{
                                  flexGrow: 1,
                                  '&.MuiTextField-root .MuiInputBase-root:hover': {
                                    borderColor: 'neutral.200',
                                  },
                                  '& .MuiFormLabel-asterisk': {
                                    color: 'error.main',
                                  },
                                  '& .MuiInputBase-root': {
                                    overflow: 'hidden', // Prevent scrollbar from appearing
                                  },
                                }}
                              />
                            )}
                          </Grid>
                        </Grid>
                        <Grid
                          container
                          spacing={2}
                          mt={1}
                        >
                          <Grid
                            lg={12}
                            md={12}
                          >
                            {loading ? (
                              <Skeleton
                                width="100%"
                                height={300}
                              />
                            ) : (
                              <FileDropzone
                                accept={{ 'image/*': [] }}
                                caption="(SVG, JPG, PNG, or gif maximum 900x400)"
                                files={files}
                                onDrop={handleFilesDrop}
                                onRemove={handleFileRemove}
                                onRemoveAll={handleFilesRemoveAll}
                              />
                            )}
                          </Grid>
                        </Grid>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Stack>
            </Grid>

            {onEmptySave && (
              <Grid lg={3}>
                <Card
                  sx={{
                    width: '100%',
                    height: 'calc(100% - 16px)',
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? theme.palette.neutral[800] : '#FFF8E8',
                    marginTop: 2,
                  }}
                >
                  <CardContent sx={{ padding: 3 }}>
                    <Stack gap={3}>
                      <Stack gap={1}>
                        <SvgIcon sx={{ height: '54px', width: '66px', color: '#FF4242' }}>
                          <FontAwesomeIcon icon={faTriangleExclamation} />
                        </SvgIcon>
                        <Stack>
                          <Typography
                            variant="h6"
                            color={'#F04438'}
                          >
                            Required Data
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              color: (theme) =>
                                theme.palette.mode === 'dark'
                                  ? theme.palette.text.secondary
                                  : theme.palette.common.black,
                            }}
                          >
                            Please complete all mandatory fields to proceed.
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ mt: '5px' }}
                          >
                            Missing data:
                          </Typography>
                        </Stack>
                      </Stack>
                      <Scrollbar
                        sx={{
                          maxHeight: 'calc(100vh - 400px)',
                          overflowX: 'hidden',
                        }}
                        autoHide={true}
                      >
                        <Stack gap={1.5}>
                          {emptyFields.map((field) => (
                            <CustomRouterLink
                              key={field}
                              href={`#${field}`}
                            >
                              <Stack
                                direction="row"
                                gap={1}
                                justifyItems="center"
                                alignItems="center"
                              >
                                <Typography
                                  variant="body1"
                                  sx={{
                                    //fontWeight: filledFields.includes(field) ? 300 : 500,
                                    fontWeight: 500,
                                    textDecoration: 'none !important',
                                    color: (theme) =>
                                      theme.palette.mode === 'dark'
                                        ? theme.palette.neutral[200]
                                        : theme.palette.common.black,
                                    '& .MuiTypography-root': { textDecoration: 'none !important' },
                                  }}
                                >
                                  {' '}
                                  {field}
                                </Typography>
                              </Stack>
                            </CustomRouterLink>
                          ))}
                          {emptyUserDefinedFields.map((field) => (
                            <CustomRouterLink
                              key={field}
                              href={`#${field}`}
                            >
                              <Stack
                                direction="row"
                                gap={1}
                                justifyItems="center"
                                alignItems="center"
                              >
                                <Typography
                                  variant="body1"
                                  sx={{
                                    fontWeight: 500,
                                    textDecoration: 'none !important',
                                    color: (theme) =>
                                      theme.palette.mode === 'dark'
                                        ? theme.palette.neutral[200]
                                        : theme.palette.common.black,
                                    '& .MuiTypography-root': { textDecoration: 'none !important' },
                                  }}
                                >
                                  {' '}
                                  {field}
                                </Typography>
                              </Stack>
                            </CustomRouterLink>
                          ))}
                        </Stack>
                      </Scrollbar>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Box
                          sx={{
                            cursor: 'pointer',
                            color: (theme) =>
                              theme.palette.mode === 'dark'
                                ? theme.palette.text.secondary
                                : theme.palette.common.black,
                          }}
                        >
                          <Stack
                            direction="row"
                            gap={0}
                            justifyContent="center"
                            alignItems="center"
                          >
                            <IconButton>
                              <FontAwesomeIcon
                                icon={faChevronLeft}
                                fontSize="18px"
                              />
                            </IconButton>
                            <Typography
                              variant="caption"
                              sx={{
                                color: (theme) =>
                                  theme.palette.mode === 'dark'
                                    ? theme.palette.text.secondary
                                    : theme.palette.common.black,
                              }}
                            >
                              Previous
                            </Typography>
                          </Stack>
                        </Box>
                        <Box
                          sx={{
                            cursor: 'pointer',
                            color: (theme) =>
                              theme.palette.mode === 'dark'
                                ? theme.palette.text.secondary
                                : theme.palette.common.black,
                          }}
                        >
                          <Stack
                            direction="row"
                            gap={0}
                            justifyContent="center"
                            alignItems="center"
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                color: (theme) =>
                                  theme.palette.mode === 'dark'
                                    ? theme.palette.text.secondary
                                    : theme.palette.common.black,
                              }}
                            >
                              Next
                            </Typography>
                            <IconButton>
                              <FontAwesomeIcon
                                icon={faChevronRight}
                                fontSize="18px"
                              />
                            </IconButton>
                          </Stack>
                        </Box>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>
          <Grid
            container
            mt={1}
            pt={1}
            pb={2}
            xl={12}
            lg={12}
            sx={{
              margin: '8px auto',
              position: 'sticky',
              bottom: 0,
              // width: '100%',
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50',
              zIndex: 1,
              marginBottom: '-24px',
            }}
          >
            <Stack
              mb={1}
              display="flex"
              direction="row"
              width="100%"
              spacing={2}
              justifyContent="flex-end"
            >
              <Button
                variant="text"
                color="inherit"
                onClick={() => {
                  setCancelDialogOpen(true);
                }}
              >
                Cancel
              </Button>
              <Button
                //type="submit"
                variant="contained"
                // disabled={!formik.isValid || !formik.dirty}
                onClick={() => {
                  //handleCreate();
                  setDialogOpen(true);
                }}
              >
                Create
              </Button>
            </Stack>
          </Grid>
        </>
      )}

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faLocationCheck}
        iconBackgroundColor="#16B364"
        title="Success"
        content="The ticket has been successfully created."
        button1Text="Create Another Ticket"
        button2Text="OK"
        Button1={handleCreateAnother}
        Button2={handleOnOK}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#f79009"
        title="Confirm Discard"
        content="Are you sure you want to discard this ticket creation. All entered information will be lost."
        button1Text="No"
        button2Text="Yes"
        Button1={handleDialogClose}
        Button2={handleYesOnCancel}
      />

      <CustomDrawer
        isOpen={openDrawer}
        onClose={locationDrawerClose}
        title={'Create Ticket'}
        subTitle={'Configure Details'}
        contentPadding={0}
        drawerWidth={1000}
        actionButton={
          <>
            <Button
              onClick={() => {
                locationDrawerClose();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                locationDrawerClose(), showSnackbar('success', 'Details configured successfully');
                checkLocationData();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <>
            {clearSelectionWarning && (
              <Stack
                direction="row"
                gap={2}
                justifyContent="space-between"
                alignItems="center"
                padding={2}
                margin={2}
                mb={0}
                sx={{ backgroundColor: error.light, borderRadius: 1.5 }}
              >
                <Stack>
                  <Typography
                    variant="body1"
                    color="text.primary"
                  >
                    Are you sure you want to clear the selection?
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  gap={2}
                >
                  <Button
                    onClick={() => {
                      setClearSelectionWarning(false);
                    }}
                    variant="text"
                    sx={{ color: 'inherit' }}
                    size="small"
                  >
                    No
                  </Button>
                  <Button
                    onClick={() => {
                      if (selectedRows.length > 1) {
                        showSnackbar('error', 'All selection(s) have been cleared');
                      } else {
                        showSnackbar('error', 'Selected location has been cleared');
                      }
                      clearSelectionClose();
                    }}
                    variant="contained"
                    color="error"
                    size="small"
                  >
                    Clear
                  </Button>
                </Stack>
              </Stack>
            )}
            <div
              style={{
                height: clearSelectionWarning ? 'calc(100vh - 181px)' : 'calc(100vh - 96px)',
              }}
            >
              <StyledDataGrid
                filterModel={filterModel}
                onFilterModelChange={(model: any) => setFilterModel(model)}
                rows={
                  showAllRows
                    ? locationRowsAssign
                    : locationRowsAssign.filter((row) => selectedRows.includes(row.id))
                }
                sx={dataGridStylesListView}
                columns={assignLocationColumns}
                density={density}
                onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                pagination={showPaginationLocationAssign}
                cellSelection
                className="editableDrawerTables"
                getCellClassName={getCellClassName}
                onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                  if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                    event.defaultMuiPrevented = true;
                  }
                }}
                initialState={{
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  columns: {
                    columnVisibilityModel: {
                      city: false,
                      state: false,
                      region: false,
                      locationType: false,
                    },
                  },
                  sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
                }}
                getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                checkboxSelection
                checkboxSelectionVisibleOnly={checkboxSelectionVisibleOnly}
                paginationModel={paginationModel}
                onPaginationModelChange={setPaginationModel}
                disableRowSelectionOnClick
                disableAggregation
                disableRowGrouping
                slots={{
                  toolbar: CustomToolbar,
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                }}
                slotProps={{
                  panel: {
                    anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                    placement: 'bottom',
                    ...(isFilterActive === false && {
                      placement: 'bottom-end',
                    }),
                  },
                  toolbar: {
                    setFilterButtonEl,
                    setColumnsButtonEl,
                    setFilterActive,
                    loadingState: loading,
                    showCreateButton: false,
                    RowSelectionModel: rowDrawerSelectionModel,
                    onAllRowSelection: allRowDrawerSelection,
                    allRowSelectionText: (
                      <>
                        All <strong>{selectedRows?.length}</strong> locations on this page are
                        selected.
                      </>
                    ),
                    allRowSelectionButtonText: allRowSelectionButtonText,
                    allRowSelectionButtonVariant: 'text',
                    allRowSelectionButtonClick: () => {
                      clearAllRowSelection
                        ? clearAllRowSelectionButton()
                        : allRowSelectionButtonClick();
                    },
                    showTrashButton: false,
                    showEllipsisMenuButton: false,
                    showEllipsisButton: false,
                    showExportButton: false,
                    showCustomMenuButtonOnClick: true,
                    drawerViewToolbarPadding: false,
                    onClickCustomMenuButtonProps: {
                      buttonText: `${selectedRows?.length} Selected`,
                      endIcon: faAngleDown,
                      buttonColor: 'inherit',
                      buttonVariant: 'text',
                      menuItems: [
                        {
                          title: 'Show Selected',
                          onClick: handleShowSelected,
                        },
                        {
                          title: 'Show All',
                          onClick: handleShowAll,
                        },
                      ],
                    },
                    onSelectSingleButtonText: 'Clear Selection',
                    onSelectSingleButtonClick: clearSelectionOpen,
                    onSelectSingleButtonVariant: 'text',
                    onSelectSingleButtonColor: 'primary',
                  } as CustomToolbarProps,
                  columnsPanel: {
                    sx: {
                      [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                        display: 'none',
                      },
                    },
                  },
                }}
                rowSelectionModel={selectedRows}
                onRowSelectionModelChange={(newRowSelectionModel: any) => {
                  if (newRowSelectionModel.length === 0) {
                    setCheckboxSelectionVisibleOnly(true);
                  }
                  {
                    newRowSelectionModel.length > 0
                      ? setRowDrawerSelectionModel(true)
                      : setRowDrawerSelectionModel(false);
                  }
                  checkboxSelectionVisibleOnly &&
                  newRowSelectionModel.length >= paginationModel.pageSize
                    ? setAllRowDrawerSelection(true)
                    : setAllRowDrawerSelection(false);

                  setSelectedRows(newRowSelectionModel);
                }}
              />
            </div>
          </>
        }
      />

      <BootstrapDialog
        onClose={bootstrapDialogClose}
        aria-labelledby="customized-dialog-title"
        open={openBootstrapDialog}
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
          },
        }}
      >
        <DialogTitle
          sx={{ m: 0, p: 2 }}
          id="customized-dialog-title"
        >
          Set Recurrence
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={bootstrapDialogClose}
          sx={{
            position: 'absolute',
            right: 9,
            top: 9,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <FontAwesomeIcon
            icon={faTimes}
            fontSize={'18px'}
          />
        </IconButton>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Stack spacing={1}>
              <Typography variant="body2">
                Start Date
                <Stack
                  color={'error.main'}
                  display={'inline-flex'}
                >
                  *
                </Stack>
              </Typography>
              <DatePicker
                format="dd/MM/yyyy"
                sx={{
                  '& .MuiInputBase-input': {
                    paddingTop: '17px',
                    paddingBottom: '18px',
                  },
                }}
              />
            </Stack>
            <Stack spacing={1}>
              <Typography variant="body2">Repeat Every</Typography>
              <Stack
                gap={2}
                flexDirection={'row'}
              >
                <TextField
                  hiddenLabel
                  value={'1'}
                  sx={{ width: '20%' }}
                />
                <Select
                  sx={{ width: '80%' }}
                  value={weekToggled}
                  onChange={handleWeekChange}
                >
                  <MenuItem value={10}>Day</MenuItem>
                  <MenuItem value={20}>Week</MenuItem>
                </Select>
              </Stack>
              {showDays && (
                <Stack
                  className="weekDays-selector"
                  gap={2}
                  flexDirection={'row'}
                >
                  <input
                    type="checkbox"
                    id="weekday-mon"
                    className="weekday"
                  />
                  <label htmlFor="weekday-mon">M</label>
                  <input
                    type="checkbox"
                    id="weekday-tue"
                    className="weekday"
                  />
                  <label htmlFor="weekday-tue">T</label>
                  <input
                    type="checkbox"
                    id="weekday-wed"
                    className="weekday"
                  />
                  <label htmlFor="weekday-wed">W</label>
                  <input
                    type="checkbox"
                    id="weekday-thu"
                    className="weekday"
                  />
                  <label htmlFor="weekday-thu">T</label>
                  <input
                    type="checkbox"
                    id="weekday-fri"
                    className="weekday"
                  />
                  <label htmlFor="weekday-fri">F</label>
                  <input
                    type="checkbox"
                    id="weekday-sat"
                    className="weekday"
                  />
                  <label htmlFor="weekday-sat">S</label>
                  <input
                    type="checkbox"
                    id="weekday-sun"
                    className="weekday"
                  />
                  <label htmlFor="weekday-sun">S</label>
                </Stack>
              )}
            </Stack>
            <Stack spacing={1}>
              <Typography variant="body2">
                End Date
                <Stack
                  color={'error.main'}
                  display={'inline-flex'}
                >
                  *
                </Stack>
              </Typography>
              <DatePicker
                format="dd/MM/yyyy"
                sx={{
                  '& .MuiInputBase-input': {
                    paddingTop: '17px',
                    paddingBottom: '18px',
                  },
                }}
              />
            </Stack>
            <Stack>
              <Typography variant="body2">Occurs every day starting 30/07/2024</Typography>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions>
          <>
            <Button
              onClick={bootstrapDialogClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                bootstrapDialogClose();
                checkRecurrenceData();
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        </DialogActions>
      </BootstrapDialog>
    </>
  );
};

export default Page;
