'use client';

import React, { useCallback, useEffect, useState, useRef, RefObject } from 'react';
import * as Yup from 'yup';
import { useFormik, FormikHelpers, FormikValues } from 'formik';
import { useRouter } from 'src/hooks/use-router';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { paths } from 'src/paths';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import {
  faLocationCheck,
  faTriangleExclamation,
  faSearch,
  faTimes,
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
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
} from '@mui/material';
import toast from 'react-hot-toast';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomRouterLink } from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { CustomEditableInputFields } from 'src/custom-components/custom-input-fields/custom-editable-input-fields';
import { alpha } from '@mui/system/colorManipulator';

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
    name: 'Default Location Template',
  },
  {
    id: 1,
    name: 'Custom Template',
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
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const locationIDRef = useRef<HTMLInputElement>(null);
  const latitudeRef = useRef<HTMLInputElement>(null);
  const longitudeRef = useRef<HTMLInputElement>(null);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const [selectedCity, setSelectedCity] = useState<string[]>([]);
  const [selectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string[]>([]);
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
    router.push(paths.dashboard.locations.index);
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
    router.push(paths.dashboard.locations.summary.index);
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

  useEffect(() => {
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
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 500,
                    }}
                  >
                    Create Location
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={true}
          subTitle="Provide the details below to create a location within the system"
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
            <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
              <Stack>
                <Typography variant="h6">Select Template</Typography>
                <Typography variant="body2">
                  Select the desired template to proceed with location creation
                </Typography>
              </Stack>
              <Grid
                mt={1}
                container
                spacing={2}
              >
                <Stack width="100%">
                  <Grid
                    xs={12}
                    md={12}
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
                            label="Template"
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
                </Stack>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {selectedTemplate.length != 0 && (
        <>
          <Grid
            container
            spacing={2}
          >
            <Grid lg={onEmptySave ? 9 : 12}>
              <Grid
                container
                mt={2}
              >
                <Grid
                  xl={11}
                  lg={12}
                  sx={{ margin: '0 auto' }}
                >
                  <Card>
                    <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                      <Stack>
                        <Typography variant="h6">System Defined</Typography>
                        <Typography variant="body2">
                          The system-defined fields containing essential location details
                        </Typography>
                      </Stack>
                      <Grid
                        mt={1}
                        container
                        spacing={2}
                      >
                        <Stack spacing={2}>
                          <Grid
                            container
                            spacing={3}
                          >
                            {systemDefinedFields.map((field, index) => {
                              return (
                                <CustomEditableInputFields
                                  loadingState={false}
                                  key={index}
                                  inputLabel={field.label}
                                  value={
                                    (formikSystemDefined.values as FormikValuesExtended)[field.name]
                                  }
                                  inputFieldName={field.name}
                                  required={field.required}
                                  readOnly={true}
                                  gridWidthLG={4}
                                  gridWidthMD={6}
                                  onEnterPress={handleEnterPress(
                                    field.label,
                                    (formikSystemDefined.values as FormikValuesExtended)[
                                      field.name
                                    ],
                                    index,
                                    false
                                  )}
                                  onChange={(event) => {
                                    formikSystemDefined.handleChange(event);
                                    handleFieldBlur(field.label, event.target.value, index, false);
                                  }}
                                  onBlur={formikSystemDefined.handleBlur}
                                  error={
                                    (formikSystemDefined.touched as FormikValuesExtended)[
                                      field.name
                                    ]
                                  }
                                  options={field.options} // Add this line to pass options
                                  freeSolo={field.freeSolo} // Optional: Add this line to allow free input
                                  helperText={field.hintText}
                                  onInputChange={field.freeSolo ? handleInputChange : undefined}
                                  onClearInput={field.freeSolo ? handleClearInput : undefined}
                                  type={field.type}
                                />
                              );
                            })}
                          </Grid>
                        </Stack>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
              <Grid
                container
                mt={2}
              >
                <Grid
                  xl={12}
                  lg={12}
                  sx={{ margin: '0 auto' }}
                >
                  <Card>
                    <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                      <Stack>
                        <Typography variant="h6">User Defined</Typography>
                        <Typography variant="body2">
                          Customized location details based on specific requirements
                        </Typography>
                      </Stack>
                      <Grid
                        mt={1}
                        container
                        spacing={2}
                      >
                        <Stack width="100%">
                          <Grid
                            xs={12}
                            md={12}
                          >
                            <Stack spacing={2}>
                              <Grid
                                container
                                spacing={3}
                              >
                                {userDefinedFields.map((field, index) => {
                                  return (
                                    <CustomEditableInputFields
                                      loadingState={false}
                                      key={index}
                                      inputLabel={field.label}
                                      value={
                                        (formikUserDefined.values as FormikValuesExtended)[
                                          field.name
                                        ]
                                      }
                                      inputFieldName={field.name}
                                      required={field.required}
                                      readOnly={true}
                                      gridWidthLG={4}
                                      gridWidthMD={6}
                                      onEnterPress={handleEnterPress(
                                        field.label,
                                        (formikUserDefined.values as FormikValuesExtended)[
                                          field.name
                                        ],
                                        index,
                                        true
                                      )}
                                      onChange={(event) => {
                                        formikUserDefined.handleChange(event);
                                        handleFieldBlur(
                                          field.label,
                                          event.target.value,
                                          index,
                                          true
                                        );
                                      }}
                                      onBlur={formikUserDefined.handleBlur}
                                      error={
                                        (formikUserDefined.touched as FormikValuesExtended)[
                                          field.name
                                        ]
                                      }
                                      options={field.options} // Add this line to pass options
                                      isMaxLength={!!field.maxLength} // This will be true if field.maxLength exists, false otherwise
                                      maxLength={field.maxLength}
                                      type={field.type}
                                    />
                                  );
                                })}
                              </Grid>
                            </Stack>
                          </Grid>
                        </Stack>
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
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
                type="submit"
                variant="contained"
                // disabled={!formik.isValid || !formik.dirty}
                onClick={() => {
                  handleCreate();
                  // setDialogOpen(true);
                }}
              >
                Create
              </Button>
            </Stack>
          </Grid>

          <CustomDialog
            isOpen={isDialogOpen}
            onClose={handleDialogClose}
            icon={faLocationCheck}
            iconBackgroundColor="#16B364"
            title="Success"
            content="The location has been successfully created."
            button1Text="Create Another Location"
            button2Text="OK"
            Button1={handleCreateAnother}
            Button2={handleOnOK}
          />
          <CustomDialog
            isOpen={isCancelDialogOpen}
            onClose={handleDialogClose}
            icon={faTriangleExclamation}
            iconBackgroundColor="#f79009"
            title="Discard"
            content="Are you sure you want to discard this location creation? All entered information will be lost."
            button1Text="No"
            button2Text="Yes"
            Button1={handleDialogClose}
            Button2={handleYesOnCancel}
          />
        </>
      )}
    </>
  );
};

export default Page;
