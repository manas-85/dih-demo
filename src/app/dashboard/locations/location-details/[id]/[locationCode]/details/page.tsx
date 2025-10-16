'use client';

import React, {useEffect, useState, ElementRef, useCallback} from 'react';
import {useMounted} from 'src/lib/hooks/use-mounted';
import {useUI} from 'src/lib/hooks/use-ui';
import {RouterLink} from 'src/components/router-link';
import {UiContextType} from 'src/providers/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import {paths} from 'src/paths';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useRouter} from 'src/lib/hooks/use-router';
import {
    Box,
    Breadcrumbs,
    Button,
    Card,
    CardContent,
    Link,
    Menu,
    MenuItem,
    Stack,
    SvgIcon,
    Skeleton,
    TextField,
    Typography,
    IconButton,
    List,
    ListItem,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import ChevronDownIcon from '@untitled-ui/icons-react/build/esm/ChevronDown';
import {Scrollbar} from 'src/components/scrollbar';
import {
    faPenToSquare,
    faCheck,
    faTriangleExclamation,
    faCircleCheck as circleCheckLight,
    faChevronLeft,
    faChevronRight,
    faTrash,
} from '@fortawesome/pro-light-svg-icons';
import {faCircleCheck as circleCheckSolid} from '@fortawesome/pro-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import {CustomRouterLink} from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {ErrorMessage, Field, Form, Formik, FormikHelpers, FormikValues, useFormik} from 'formik';
import * as Yup from 'yup';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import {CustomEditableInputFields} from 'src/custom-components/custom-input-fields/custom-editable-input-fields';
import {useParams} from 'next/navigation';
import {locationsApi} from '@/app/api/locations';
import {HttpStatusCode} from 'axios';
import {googleMapConfig} from '@/config';
import {
    FieldsMapper, FieldsMapperWithInstance, LocationDetailsDTO, Field as LocationField, Section, CoreFieldDefaultIds,
    CreateLocationRequest, MediaFile,
} from '@/types/location-types';
import {FieldType} from '@/types/field-types';

const googleMapsAPIKey = googleMapConfig.apiKey;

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
    {id: 0, name: 'Afghanistan', code: 'AF'},
    {id: 1, name: 'Åland Islands', code: 'AX'},
    {id: 2, name: 'Albania', code: 'AL'},
    {id: 3, name: 'Algeria', code: 'DZ'},
    {id: 4, name: 'American Samoa', code: 'AS'},
    {id: 5, name: 'AndorrA', code: 'AD'},
    {id: 6, name: 'Angola', code: 'AO'},
    {id: 7, name: 'Anguilla', code: 'AI'},
    {id: 8, name: 'Antarctica', code: 'AQ'},
    {id: 9, name: 'Antigua and Barbuda', code: 'AG'},
    {id: 10, name: 'Argentina', code: 'AR'},
    {id: 11, name: 'Armenia', code: 'AM'},
    {id: 12, name: 'Aruba', code: 'AW'},
    {id: 13, name: 'Australia', code: 'AU'},
    {id: 14, name: 'Austria', code: 'AT'},
    {id: 15, name: 'Azerbaijan', code: 'AZ'},
    {id: 16, name: 'Bahamas', code: 'BS'},
    {id: 17, name: 'Bahrain', code: 'BH'},
    {id: 18, name: 'Bangladesh', code: 'BD'},
    {id: 19, name: 'Barbados', code: 'BB'},
    {id: 20, name: 'Belarus', code: 'BY'},
    {id: 21, name: 'Belgium', code: 'BE'},
    {id: 22, name: 'Belize', code: 'BZ'},
    {id: 23, name: 'Benin', code: 'BJ'},
    {id: 24, name: 'Bermuda', code: 'BM'},
    {id: 25, name: 'Bhutan', code: 'BT'},
    {id: 26, name: 'Bolivia', code: 'BO'},
    {id: 27, name: 'Bosnia and Herzegovina', code: 'BA'},
    {id: 28, name: 'Botswana', code: 'BW'},
    {id: 29, name: 'Bouvet Island', code: 'BV'},
    {id: 30, name: 'Brazil', code: 'BR'},
    {id: 31, name: 'British Indian Ocean Territory', code: 'IO'},
    {id: 32, name: 'Brunei Darussalam', code: 'BN'},
    {id: 33, name: 'Bulgaria', code: 'BG'},
    {id: 34, name: 'Burkina Faso', code: 'BF'},
    {id: 35, name: 'Burundi', code: 'BI'},
    {id: 36, name: 'Cambodia', code: 'KH'},
    {id: 37, name: 'Cameroon', code: 'CM'},
    {id: 38, name: 'Canada', code: 'CA'},
    {id: 39, name: 'Cape Verde', code: 'CV'},
    {id: 40, name: 'Cayman Islands', code: 'KY'},
    {id: 41, name: 'Central African Republic', code: 'CF'},
    {id: 42, name: 'Chad', code: 'TD'},
    {id: 43, name: 'Chile', code: 'CL'},
    {id: 44, name: 'China', code: 'CN'},
    {id: 45, name: 'Christmas Island', code: 'CX'},
    {id: 46, name: 'Cocos (Keeling) Islands', code: 'CC'},
    {id: 47, name: 'Colombia', code: 'CO'},
    {id: 48, name: 'Comoros', code: 'KM'},
    {id: 49, name: 'Congo', code: 'CG'},
    {id: 50, name: 'Congo, The Democratic Republic of the', code: 'CD'},
    {id: 51, name: 'Cook Islands', code: 'CK'},
    {id: 52, name: 'Costa Rica', code: 'CR'},
    {id: 53, name: 'Cote D\'Ivoire', code: 'CI'},
    {id: 54, name: 'Croatia', code: 'HR'},
    {id: 55, name: 'Cuba', code: 'CU'},
    {id: 56, name: 'Cyprus', code: 'CY'},
    {id: 57, name: 'Czech Republic', code: 'CZ'},
    {id: 58, name: 'Denmark', code: 'DK'},
    {id: 59, name: 'Djibouti', code: 'DJ'},
    {id: 60, name: 'Dominica', code: 'DM'},
    {id: 61, name: 'Dominican Republic', code: 'DO'},
    {id: 62, name: 'Ecuador', code: 'EC'},
    {id: 63, name: 'Egypt', code: 'EG'},
    {id: 64, name: 'El Salvador', code: 'SV'},
    {id: 65, name: 'Equatorial Guinea', code: 'GQ'},
    {id: 66, name: 'Eritrea', code: 'ER'},
    {id: 67, name: 'Estonia', code: 'EE'},
    {id: 68, name: 'Ethiopia', code: 'ET'},
    {id: 69, name: 'Falkland Islands (Malvinas)', code: 'FK'},
    {id: 70, name: 'Faroe Islands', code: 'FO'},
    {id: 71, name: 'Fiji', code: 'FJ'},
    {id: 72, name: 'Finland', code: 'FI'},
    {id: 73, name: 'France', code: 'FR'},
    {id: 74, name: 'French Guiana', code: 'GF'},
    {id: 75, name: 'French Polynesia', code: 'PF'},
    {id: 76, name: 'French Southern Territories', code: 'TF'},
    {id: 77, name: 'Gabon', code: 'GA'},
    {id: 78, name: 'Gambia', code: 'GM'},
    {id: 79, name: 'Georgia', code: 'GE'},
    {id: 80, name: 'Germany', code: 'DE'},
    {id: 81, name: 'Ghana', code: 'GH'},
    {id: 82, name: 'Gibraltar', code: 'GI'},
    {id: 83, name: 'Greece', code: 'GR'},
    {id: 84, name: 'Greenland', code: 'GL'},
    {id: 85, name: 'Grenada', code: 'GD'},
    {id: 86, name: 'Guadeloupe', code: 'GP'},
    {id: 87, name: 'Guam', code: 'GU'},
    {id: 88, name: 'Guatemala', code: 'GT'},
    {id: 89, name: 'Guernsey', code: 'GG'},
    {id: 90, name: 'Guinea', code: 'GN'},
    {id: 91, name: 'Guinea-Bissau', code: 'GW'},
    {id: 92, name: 'Guyana', code: 'GY'},
    {id: 93, name: 'Haiti', code: 'HT'},
    {id: 94, name: 'Heard Island and Mcdonald Islands', code: 'HM'},
    {id: 95, name: 'Holy See (Vatican City State)', code: 'VA'},
    {id: 96, name: 'Honduras', code: 'HN'},
    {id: 97, name: 'Hong Kong', code: 'HK'},
    {id: 98, name: 'Hungary', code: 'HU'},
    {id: 99, name: 'Iceland', code: 'IS'},
    {id: 100, name: 'India', code: 'IN'},
    {id: 101, name: 'Indonesia', code: 'ID'},
    {id: 102, name: 'Iran, Islamic Republic Of', code: 'IR'},
    {id: 103, name: 'Iraq', code: 'IQ'},
    {id: 104, name: 'Ireland', code: 'IE'},
    {id: 105, name: 'Isle of Man', code: 'IM'},
    {id: 106, name: 'Israel', code: 'IL'},
    {id: 107, name: 'Italy', code: 'IT'},
    {id: 108, name: 'Jamaica', code: 'JM'},
    {id: 109, name: 'Japan', code: 'JP'},
    {id: 110, name: 'Jersey', code: 'JE'},
    {id: 111, name: 'Jordan', code: 'JO'},
    {id: 112, name: 'Kazakhstan', code: 'KZ'},
    {id: 113, name: 'Kenya', code: 'KE'},
    {id: 114, name: 'Kiribati', code: 'KI'},
    {id: 115, name: 'Korea, Democratic People\'S Republic of', code: 'KP'},
    {id: 116, name: 'Korea, Republic of', code: 'KR'},
    {id: 117, name: 'Kuwait', code: 'KW'},
    {id: 118, name: 'Kyrgyzstan', code: 'KG'},
    {id: 119, name: 'Lao People\'S Democratic Republic', code: 'LA'},
    {id: 120, name: 'Latvia', code: 'LV'},
    {id: 121, name: 'Lebanon', code: 'LB'},
    {id: 122, name: 'Lesotho', code: 'LS'},
    {id: 123, name: 'Liberia', code: 'LR'},
    {id: 124, name: 'Libyan Arab Jamahiriya', code: 'LY'},
    {id: 125, name: 'Liechtenstein', code: 'LI'},
    {id: 126, name: 'Lithuania', code: 'LT'},
    {id: 127, name: 'Luxembourg', code: 'LU'},
    {id: 128, name: 'Macao', code: 'MO'},
    {id: 129, name: 'Macedonia, The Former Yugoslav Republic of', code: 'MK'},
    {id: 130, name: 'Madagascar', code: 'MG'},
    {id: 131, name: 'Malawi', code: 'MW'},
    {id: 132, name: 'Malaysia', code: 'MY'},
    {id: 133, name: 'Maldives', code: 'MV'},
    {id: 134, name: 'Mali', code: 'ML'},
    {id: 135, name: 'Malta', code: 'MT'},
    {id: 136, name: 'Marshall Islands', code: 'MH'},
    {id: 137, name: 'Martinique', code: 'MQ'},
    {id: 138, name: 'Mauritania', code: 'MR'},
    {id: 139, name: 'Mauritius', code: 'MU'},
    {id: 140, name: 'Mayotte', code: 'YT'},
    {id: 141, name: 'Mexico', code: 'MX'},
    {id: 142, name: 'Micronesia, Federated States of', code: 'FM'},
    {id: 143, name: 'Moldova, Republic of', code: 'MD'},
    {id: 144, name: 'Monaco', code: 'MC'},
    {id: 145, name: 'Mongolia', code: 'MN'},
    {id: 146, name: 'Montserrat', code: 'MS'},
    {id: 147, name: 'Morocco', code: 'MA'},
    {id: 148, name: 'Mozambique', code: 'MZ'},
    {id: 149, name: 'Myanmar', code: 'MM'},
    {id: 150, name: 'Namibia', code: 'NA'},
    {id: 151, name: 'Nauru', code: 'NR'},
    {id: 152, name: 'Nepal', code: 'NP'},
    {id: 153, name: 'Netherlands', code: 'NL'},
    {id: 154, name: 'Netherlands Antilles', code: 'AN'},
    {id: 155, name: 'New Caledonia', code: 'NC'},
    {id: 156, name: 'New Zealand', code: 'NZ'},
    {id: 157, name: 'Nicaragua', code: 'NI'},
    {id: 158, name: 'Niger', code: 'NE'},
    {id: 159, name: 'Nigeria', code: 'NG'},
    {id: 160, name: 'Niue', code: 'NU'},
    {id: 161, name: 'Norfolk Island', code: 'NF'},
    {id: 162, name: 'Northern Mariana Islands', code: 'MP'},
    {id: 163, name: 'Norway', code: 'NO'},
    {id: 164, name: 'Oman', code: 'OM'},
    {id: 165, name: 'Pakistan', code: 'PK'},
    {id: 166, name: 'Palau', code: 'PW'},
    {id: 167, name: 'Palestinian Territory, Occupied', code: 'PS'},
    {id: 168, name: 'Panama', code: 'PA'},
    {id: 169, name: 'Papua New Guinea', code: 'PG'},
    {id: 170, name: 'Paraguay', code: 'PY'},
    {id: 171, name: 'Peru', code: 'PE'},
    {id: 172, name: 'Philippines', code: 'PH'},
    {id: 173, name: 'Pitcairn', code: 'PN'},
    {id: 174, name: 'Poland', code: 'PL'},
    {id: 175, name: 'Portugal', code: 'PT'},
    {id: 176, name: 'Puerto Rico', code: 'PR'},
    {id: 177, name: 'Qatar', code: 'QA'},
    {id: 178, name: 'Reunion', code: 'RE'},
    {id: 179, name: 'Romania', code: 'RO'},
    {id: 180, name: 'Russian Federation', code: 'RU'},
    {id: 181, name: 'RWANDA', code: 'RW'},
    {id: 182, name: 'Saint Helena', code: 'SH'},
    {id: 183, name: 'Saint Kitts and Nevis', code: 'KN'},
    {id: 184, name: 'Saint Lucia', code: 'LC'},
    {id: 185, name: 'Saint Pierre and Miquelon', code: 'PM'},
    {id: 186, name: 'Saint Vincent and the Grenadines', code: 'VC'},
    {id: 187, name: 'Samoa', code: 'WS'},
    {id: 188, name: 'San Marino', code: 'SM'},
    {id: 189, name: 'Sao Tome and Principe', code: 'ST'},
    {id: 190, name: 'Saudi Arabia', code: 'SA'},
    {id: 191, name: 'Senegal', code: 'SN'},
    {id: 192, name: 'Serbia and Montenegro', code: 'CS'},
    {id: 193, name: 'Seychelles', code: 'SC'},
    {id: 194, name: 'Sierra Leone', code: 'SL'},
    {id: 195, name: 'Singapore', code: 'SG'},
    {id: 196, name: 'Slovakia', code: 'SK'},
    {id: 197, name: 'Slovenia', code: 'SI'},
    {id: 198, name: 'Solomon Islands', code: 'SB'},
    {id: 199, name: 'Somalia', code: 'SO'},
    {id: 200, name: 'South Africa', code: 'ZA'},
    {id: 201, name: 'South Georgia and the South Sandwich Islands', code: 'GS'},
    {id: 202, name: 'Spain', code: 'ES'},
    {id: 203, name: 'Sri Lanka', code: 'LK'},
    {id: 204, name: 'Sudan', code: 'SD'},
    {id: 205, name: 'Suriname', code: 'SR'},
    {id: 206, name: 'Svalbard and Jan Mayen', code: 'SJ'},
    {id: 207, name: 'Swaziland', code: 'SZ'},
    {id: 208, name: 'Sweden', code: 'SE'},
    {id: 209, name: 'Switzerland', code: 'CH'},
    {id: 210, name: 'Syrian Arab Republic', code: 'SY'},
    {id: 211, name: 'Taiwan, Province of China', code: 'TW'},
    {id: 212, name: 'Tajikistan', code: 'TJ'},
    {id: 213, name: 'Tanzania, United Republic of', code: 'TZ'},
    {id: 214, name: 'Thailand', code: 'TH'},
    {id: 215, name: 'Timor-Leste', code: 'TL'},
    {id: 216, name: 'Togo', code: 'TG'},
    {id: 217, name: 'Tokelau', code: 'TK'},
    {id: 218, name: 'Tonga', code: 'TO'},
    {id: 219, name: 'Trinidad and Tobago', code: 'TT'},
    {id: 220, name: 'Tunisia', code: 'TN'},
    {id: 221, name: 'Turkey', code: 'TR'},
    {id: 222, name: 'Turkmenistan', code: 'TM'},
    {id: 223, name: 'Turks and Caicos Islands', code: 'TC'},
    {id: 224, name: 'Tuvalu', code: 'TV'},
    {id: 225, name: 'Uganda', code: 'UG'},
    {id: 226, name: 'Ukraine', code: 'UA'},
    {id: 227, name: 'United Arab Emirates', code: 'AE'},
    {id: 228, name: 'United Kingdom', code: 'GB'},
    {id: 229, name: 'United States', code: 'US'},
    {id: 230, name: 'United States Minor Outlying Islands', code: 'UM'},
    {id: 231, name: 'Uruguay', code: 'UY'},
    {id: 232, name: 'Uzbekistan', code: 'UZ'},
    {id: 233, name: 'Vanuatu', code: 'VU'},
    {id: 234, name: 'Venezuela', code: 'VE'},
    {id: 235, name: 'Viet Nam', code: 'VN'},
    {id: 236, name: 'Virgin Islands, British', code: 'VG'},
    {id: 237, name: 'Virgin Islands, U.S.', code: 'VI'},
    {id: 238, name: 'Wallis and Futuna', code: 'WF'},
    {id: 239, name: 'Western Sahara', code: 'EH'},
    {id: 240, name: 'Yemen', code: 'YE'},
    {id: 241, name: 'Zambia', code: 'ZM'},
    {id: 242, name: 'Zimbabwe', code: 'ZW'},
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

const locationDefinedValidationSchema = Yup.object().shape({
    locationID: Yup.string().required('Location ID is required'),
    latitude: Yup.string().required('Latitude is required'),
    longitude: Yup.string().required('Longitude is required'),
    state: Yup.string().required('State is required'),
    city: Yup.string().required('City is required'),
    address: Yup.string().required('Address is required'),
    region: Yup.string().required('Region is required'),
    fieldEngineer: Yup.string(),
    locationType: Yup.string(),
    locationManager: Yup.string().required('Location Manager is required'),
});

// Initial values for the location information fields
const locationDefinedInitialValues = {
    locationID: 'FL04A',
    latitude: '28.5636',
    longitude: '-82.0242',
    state: 'FL',
    city: 'Webster',
    address: '4481 County Rd suite 772, Linden, FL',
    region: 'Panhandle',
    fieldEngineer: 'Brandon Williams',
    locationType: 'RAN',
    locationManager: 'Matthew Pattison',
};

const userDefinedValidationSchema = Yup.object().shape({
    county: Yup.string(),
    country: Yup.string(),
    siteStatus: Yup.string(),
    siteName: Yup.string(),
    structureType: Yup.string(),
    towerOwner: Yup.string(),
    assetSiteNumber: Yup.string(),
    siteAccessCombo: Yup.string(),
    siteDrivingDirections: Yup.string(),
    // ndSsnPm: Yup.string(),
    // pMTWRCO: Yup.string(),
    // cMTWRCO: Yup.string(),
    structureHeight: Yup.string(),
    antennaPanelCount: Yup.string(),
    mountingBracketAzimuth: Yup.string(),
    physicalAntennaFace: Yup.string(),
    notes: Yup.string(),
    rfProposedRadHeight: Yup.string(),
    proposedRAD: Yup.string(),
    dishSize: Yup.string(),
    approvedRADHeight: Yup.string(),
    aCPowerSource: Yup.string(),
    utilityCompanyName: Yup.string(),
    utilityAccountNumber: Yup.string(),
    utilityPhone: Yup.string(),
    zoningJurisdiction: Yup.string(),
    cNZoningContactNumber: Yup.string(),
    zoningContactName: Yup.string(),
    backhaulSolution: Yup.string(),
    zoningNotes: Yup.string(),
    powerInverterInstalled: Yup.string(),
    fireHazard: Yup.string(),
});

// Initial values for the userDefinedInitialValues
const userDefinedInitialValues = {
    county: 'Sumter',
    country: 'USA',
    siteStatus: 'In Buildout',
    siteName: 'Linden - AT&T Acquisition',
    structureType: 'Self Support',
    towerOwner: 'ATC',
    assetSiteNumber: '88447',
    siteAccessCombo: 'ATC NOC 877-518-6937',
    siteDrivingDirections:
        'From Interstate 75 take exit 301 Highway 50 and go on East on 50 for 15 miles to CR772 and turn right then immediate left. Site is on the right',
    // ndSsnPm: 'Emily Mottola',
    // pMTWRCO: 'Kevin Pattison',
    // cMTWRCO: 'Steven Rick',
    structureHeight: '90',
    antennaPanelCount: '90',
    mountingBracketAzimuth: '105/135/165/195/225/225',
    physicalAntennaFace: '105',
    notes: 'N/A',
    rfProposedRadHeight: '90',
    proposedRAD: '6',
    dishSize: '1.2',
    approvedRADHeight: '90 pending amend',
    aCPowerSource: 'Commercial',
    utilityCompanyName: 'SECO Energy',
    utilityAccountNumber: '9603733001',
    utilityPhone: '352-429-2195 Groveland Office',
    zoningJurisdiction: 'Sumter County',
    cNZoningContactNumber: '352-851-5525',
    zoningContactName: 'Tim Kelly',
    backhaulSolution: 'Microwave',
    zoningNotes: 'N/A',
    powerInverterInstalled: 'Yes',
    fireHazard: 'No',
};

interface FormikValuesExtended extends FormikValues {
    [key: string]: any;
}

const Page = () => {
    const params = useParams();
    const isMounted = useMounted();
    const {setComponent} = useUI<UiContextType>();
    const {showSnackbar} = useUI();
    const loading = useLoadingDelay();
    const router = useRouter();
    const theme = useTheme();
    const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [onEmptySave, setOnEmptySave] = useState<boolean>(false);
    const [showData, setShowData] = useState<boolean>(false);
    const [isDialogOpen, setDialogOpen] = React.useState(false);
    const [isDeleteOpen, setDeleteOpen] = React.useState(false);
    const [emptyFields, setEmptyFields] = useState<string[]>([]);
    const [filledFields, setFilledFields] = useState<string[]>([]);
    const [emptyUserDefinedFields, setEmptyUserDefinedFields] = useState<string[]>([]);
    const [filledUserDefinedFields, setFilledUserDefinedFields] = useState<string[]>([]);
    const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);

    // State variable for current location ID
    const [currentLocationId, setCurrentLocationId] = useState<string>(params.id as string);
    const [currentLocationName, setCurrentLocationName] = useState<string>('');
    const [currentLongitude, setCurrentLongitude] = useState<number>(0);
    const [currentLatitude, setCurrentLatitude] = useState<number>(0);
    const [currentLocationDetails, setCurrentLocationDetails] = useState<LocationDetailsDTO>({});

    const [systemDefinedFields, setSystemDefinedFields] = useState<FieldsMapper[]>([]);
    const [userDefinedSections, setUserDefinedSections] = useState<Section[]>([]);
    const [userDefinedFieldsFromAPI, setUserDefinedFieldsFromAPI] = useState<FieldsMapperWithInstance[]>([]);

    // Separate state for non-repeatable and repeatable section fields
    const [nonRepeatableFields, setNonRepeatableFields] = useState<FieldsMapperWithInstance[]>([]);
    const [repeatableFields, setRepeatableFields] = useState<FieldsMapperWithInstance[]>([]);

    // Track section instances: { sectionId: number of instances }
    const [sectionInstances, setSectionInstances] = useState<{ [sectionId: string]: number }>({});

    const storedIsEdit = localStorage.getItem('isEdit');
    const [isEdit, setEdit] = useState<boolean>(storedIsEdit ? JSON.parse(storedIsEdit) : false);

    /**
     * Optimized mapper function to transform Field[] to FieldsMapper[]
     * Time Complexity: O(n × m) where n = fields, m = avg dropdown values
     * Space Complexity: O(n × m)
     */
    const mapFieldsToFieldsMapper = (fields: LocationField[], instanceNumber?: number, locationDetails?: LocationDetailsDTO): FieldsMapperWithInstance[] => {
        // Pre-allocate array with known size for better memory performance
        const result: FieldsMapperWithInstance[] = new Array(fields.length);

        for (let i = 0; i < fields.length; i++) {
            const field = fields[i];
            const dataType = field.dataType; // Cache nested object reference
            const dropdownGroup = field.dropdownGroup; // Cache nested object reference
            const userGroup = field.userOptions;


            // Process dropdown options only if they exist (early return pattern)
            let options: { id: number | string; name: string }[] | undefined = undefined;

            if (dropdownGroup?.values) {
                const values = dropdownGroup.values;
                options = new Array(values.length);
                for (let j = 0; j < values.length; j++) {
                    const value = values[j];
                    options[j] = {
                        id: value.id ?? j,
                        name: value.displayText || '',
                    };
                }
            }

            if (userGroup && userGroup.length) {
                const values = userGroup;
                options = new Array(values.length);
                for (let j = 0; j < values.length; j++) {
                    const value = values[j];
                    options[j] = {
                        id: value.id ?? j,
                        name: value.fullName || '',
                    };
                }
            }

            // Determine the value for the field
            // For dropdown fields, map dropdownSelections to selectedOptions
            // For other fields, use the field.value directly
            let fieldValue: string | any = field.value;
            let selectedOptions: any = undefined;
            let defaultSelectedOptions: any = undefined;

            if ((dropdownGroup || userGroup) && field.dropdownSelections && field.dropdownSelections.length > 0) {


                // If dropdown has selections, map them to option objects
                if (dropdownGroup?.allowMultiSelect) {
                    // For multi-select, map to an array of option objects
                    // selectedOptions = field.dropdownSelections.map(selection => {
                    //     const matchingOption = options?.find(opt => opt.id === selection.valueId);
                    //     return matchingOption || {id: selection.valueId, name: selection.displayText};
                    // });
                    // console.log(`✅ Multi-select selectedOptions:`, selectedOptions);
                } else {
                    // For single-select, map to a single option object
                    const selection = field.dropdownSelections[0];
                    const matchingOption = options?.find(opt => opt.id === selection.valueId);
                    selectedOptions = matchingOption || {id: selection.valueId, name: selection.displayText};
                    console.log(`✅ Single-select selectedOptions:`, selectedOptions);
                }

                // Store original selected options as default
                defaultSelectedOptions = selectedOptions;
                // Clear the simple value for dropdown fields
                fieldValue = undefined;
            }

            const associatedFields = locationDetails?.mediaFiles?.filter(x => x.locationFieldTemplateId == field.locationFieldTemplateId);
            if (associatedFields && associatedFields.length > 0) {
                fieldValue = associatedFields;
            }

            result[i] = {
                id: field.id,
                locationFieldTemplateId: field.locationFieldTemplateId,
                label: field.fieldAlias || field.displayName || '',
                value: options?.length ? selectedOptions : fieldValue, // Simple field value (text, number, etc.) - undefined for dropdowns
                validationPattern: dataType?.validationRegex || '',
                required: field.isRequired ?? false,
                isActive: field.isActive ?? false,
                name: field.fieldName || '',
                options: options,
                type: dataType?.displayName || field.dataTypeName,
                fieldName: dataType?.fieldName,
                typeId: dataType?.id,
                maxLength: dataType?.maxLength,
                instanceNumber: instanceNumber,
                originalFieldId: field.id,
      fileExtension: dataType?.allowedMediaTypes ?? null,
      fileSize: dataType.maxFileSizeMB,
      maxValue: dataType.maxValue,
      minValue: dataType.minValue,
                allowMultiSelect: dropdownGroup?.allowMultiSelect ?? false,
                selectedOptions: selectedOptions, // Current dropdown selection(s)
                defaultSelectedOptions: defaultSelectedOptions, // Default dropdown selection(s)
            };
        }

        return result;
    };

    // Function to fetch location details
    const fetchLocationDetails = useCallback(async () => {
        try {
            console.log('🔄 Fetching location details for ID:', currentLocationId);

            let locationDetails = await locationsApi.fetchLocationDetails(currentLocationId);

            locationDetails.mediaFiles.forEach(x => {
                if (x) {
                    x.filePath = x.fileUrl;
                    x.isDeleted = false;
                }
            });

            locationDetails.latitude = parseFloat(
                locationDetails.sections?.find(x => x.isSystemSection == true).fields?.find(x => x.defaultFieldId == CoreFieldDefaultIds.Latitude).value,
            );
            locationDetails.longitude = parseFloat(
                locationDetails.sections?.find(x => x.isSystemSection == true).fields?.find(x => x.defaultFieldId == CoreFieldDefaultIds.Longitude).value,
            );

            console.log('✅ Location details fetched successfully:', locationDetails);
            console.log('📍 Location code from API:', locationDetails.locationCode);

            // Set the location name with proper fallback
            if (locationDetails.locationCode) {
                setCurrentLocationName(locationDetails.locationCode);
                console.log('✅ Location name set to:', locationDetails.locationCode);
            } else {
                console.warn('⚠️ Location code is undefined in API response');
                setCurrentLocationName('Unknown Location');
            }

            setCurrentLatitude(locationDetails.latitude);
            setCurrentLongitude(locationDetails.longitude);
            setCurrentLocationDetails(locationDetails);

            // Process system-defined section
            const systemDefinedSection = locationDetails.sections.find(x => x.isSystemSection == true);
            if (systemDefinedSection) {
                const systemFields = systemDefinedSection.fields;
                setSystemDefinedFields(mapFieldsToFieldsMapper(systemFields, null, locationDetails));
            }

            // Process user-defined sections
            const userSections = locationDetails.sections.filter(x => x.isSystemSection != true);
            setUserDefinedSections(userSections);

            // Flatten all fields from all instances of all user-defined sections
            const allUserFields: FieldsMapperWithInstance[] = [];
            const nonRepFields: FieldsMapperWithInstance[] = [];
            const repFields: FieldsMapperWithInstance[] = [];

            userSections.forEach(section => {
                if (section.instances) {
                    section.instances.forEach(instance => {
                        if (instance.fields) {
                            const mappedFields = mapFieldsToFieldsMapper(instance.fields, instance.instanceNumber, locationDetails);
                            // Add section information to each field
                            mappedFields.forEach(field => {
                                field.sectionId = section.id;
                                field.sectionName = section.displayName || section.sectionName;
                                field.instanceNumber = instance.instanceNumber;
                                field.instanceId = instance.id as string;
                            });


                            // Separate fields by section type
                            if (section.isRepeatable) {
                                repFields.push(...mappedFields);
                            } else {
                                nonRepFields.push(...mappedFields);
                            }

                            allUserFields.push(...mappedFields);
                        }
                    });
                }
            });

            setUserDefinedFieldsFromAPI(allUserFields);
            setNonRepeatableFields(nonRepFields);
            setRepeatableFields(repFields);

            // Initialize section instances count based on fetched data
            const initialSectionInstances: { [sectionId: string]: number } = {};
            userSections.forEach(section => {
                if (section.id && section.instances && section.instances.length > 0) {
                    // Find the maximum instance number for this section
                    const maxInstanceNumber = Math.max(...section.instances.map(inst => inst.instanceNumber || 1));
                    initialSectionInstances[section.id] = maxInstanceNumber;
                }
            });
            setSectionInstances(initialSectionInstances);
        } catch (error) {
            console.error('❌ Error fetching location details:', error);
            // Handle error appropriately

            const statusCode = error?.status;
            let errorData = error?.error || error?.message;

            if (statusCode == HttpStatusCode.BadRequest) {
                console.log(error);
                let errorMessage = 'Bad Request - Invalid data provided';

                if (errorData?.errors && Array.isArray(errorData.errors)) {
                    errorMessage = errorData.errors.join(', ');
                } else if (errorData?.message) {
                    errorMessage = errorData.message;
                } else if (typeof errorData === 'string') {
                    errorMessage = errorData;
                } else if (typeof errorData?.error === 'string') {
                    errorMessage = errorData.error;
                }

                showSnackbar('error', errorMessage);
            } else {
                const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
                showSnackbar('warning', errorMessage);
            }
        }
    }, [currentLocationId, showSnackbar]);

    // Function to create a new instance of a repeatable section
    const createSectionInstance = useCallback((sectionId: string, section: Section) => {
        debugger;
        const currentInstanceCount = sectionInstances[sectionId] || 1;
        const newInstanceNumber = currentInstanceCount + 1;

        // Check repeat limit
        if (section.repeatLimit && newInstanceNumber > section.repeatLimit) {
            showSnackbar('warning', `Maximum of ${section.repeatLimit} instances allowed for this section.`);
            return;
        }

        // Get the original fields for this section from the first instance
        const firstInstance = section.instances?.[0];
        if (!firstInstance || !firstInstance.fields) {
            showSnackbar('error', 'Unable to create new instance - no template fields found.');
            return;
        }

        const sectionFields = firstInstance.fields;
        const newInstanceFields = mapFieldsToFieldsMapper(sectionFields, newInstanceNumber, currentLocationDetails);

        // Add section information to each field
        newInstanceFields.forEach(field => {
            field.sectionId = section.id;
            field.sectionName = section.displayName || section.sectionName;
            field.instanceNumber = newInstanceNumber;
            // Generate a temporary instance ID (will be replaced when saved to backend)
            field.instanceId = `temp_${section.id}_${newInstanceNumber}`;
        });

        // Update section instances count
        setSectionInstances(prev => ({
            ...prev,
            [sectionId]: newInstanceNumber,
        }));

        // Add new fields to the appropriate state based on section type
        if (section.isRepeatable) {
            setRepeatableFields(prev => [...prev, ...newInstanceFields]);
        }

        // Also add to the combined userDefinedFieldsFromAPI
        setUserDefinedFieldsFromAPI(prev => [...prev, ...newInstanceFields]);

        // Update the section to include the new instance
        setUserDefinedSections(prev => {
            return prev.map(s => {
                if (s.id === sectionId) {
                    const newInstance = {
                        id: `temp_${section.id}_${newInstanceNumber}`,
                        instanceNumber: newInstanceNumber,
                        instanceName: newInstanceNumber > 1 ? `Instance ${newInstanceNumber}` : null,
                        fields: newInstanceFields,
                        isNotApplicable: false,
                    };
                    return {
                        ...s,
                        instances: [...(s.instances || []), newInstance],
                    };
                }
                return s;
            });
        });

        console.log(`✅ Created instance ${newInstanceNumber} for section ${section.displayName || section.sectionName}`);
        showSnackbar('success', `Instance ${newInstanceNumber} created successfully.`);
    }, [sectionInstances, currentLocationDetails, showSnackbar, mapFieldsToFieldsMapper]);

    const hasEmptyFields = emptyFields.length > 0 || emptyUserDefinedFields.length > 0;
    const [inputValue, setInputValue] = useState<string>('');
    const [selectedCity, setSelectedCity] = useState<string[]>([]);
    const [locationInformationFields, setLocationInformationFields] = useState([
        {
            validationPattern: '',
            label: 'Location ID',
            value: 'FL04A',
            required: true,
            name: 'locationID',
            // hintText: 'Reference code to identify a location',
        },
        {
            label: 'Latitude',
            value: '28.5636',
            required: true,
            name: 'latitude',
            // hintText: 'Decimal field range: -90.0000 to 90.0000',
            type: 'number',
        },
        {
            label: 'Longitude',
            value: '-82.0242',
            required: true,
            name: 'longitude',
            // hintText: 'Decimal field range: -180.0000 to 180.0000',
            type: 'number',
        },
        {
            label: 'Address',
            value: '4481 County Rd suite 772, Linden, FL',
            required: false,
            name: 'address',
            //  hintText: 'Address of the location to be created',
        },
        {
            label: 'State',
            value: 'FL',
            required: false,
            name: 'state',
            options: State.map(type => type.name), // Use the stateOptions array here
            // hintText: 'State of the location to be created',
        },
        {
            label: 'City',
            value: 'Webster',
            required: false,
            name: 'city',
            options: City.map(type => type.name),
            freeSolo: true,
            //  hintText: 'City of the location to be created',
        },
        {
            label: 'Region',
            value: 'Panhandle',
            required: false,
            name: 'region',
            options: Region.map(type => type.name),
            // hintText: 'Region of the location to be created',
        },
        {
            label: 'Field Engineer',
            value: 'Brandon Williams',
            required: false,
            name: 'fieldEngineer',
            options: FieldEngineer.map(type => type.name),
            //hintText: 'The person responsible for location operations',
        },
        {
            label: 'Location Type',
            value: 'RAN',
            required: false,
            name: 'locationType',
            options: LocationType.map(type => type.name),
            //hintText: 'Type of the location to be created',
        },
        {
            label: 'Location Manager',
            value: 'Matthew Pattison',
            required: false,
            name: 'locationManager',
            options: LocationManager.map(type => type.name),
            // hintText: 'The person authorized to manage a location',
        },
    ]);


    // Fetch location details when page loads
    useEffect(() => {
        if (currentLocationId) {
            fetchLocationDetails();
        }
    }, [currentLocationId, fetchLocationDetails]);

    // Debug: Monitor currentLocationName changes
    useEffect(() => {
        console.log('🔄 currentLocationName state changed to:', currentLocationName);
    }, [currentLocationName]);

    // Update local storage whenever isEdit changes
    useEffect(() => {
        localStorage.setItem('isEdit', JSON.stringify(isEdit));
        if (isEdit === true) {
            setShowData(true);
        }
    }, [isEdit]);
    const handleClose = () => {
        setAnchorEl(null);
        setCancelDialogOpen(false);
    };
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleEdit = () => {
        setEdit(!isEdit);
        setShowData(true);
    };

    const handleData = () => {
        setShowData(!showData);
    };

    const handleInputChange = (_event: React.ChangeEvent<{}>, newInputValue: string) => {
        setInputValue(newInputValue);
    };

    const handleClearInput = () => {
        setInputValue('');
        setSelectedCity([]);
    };

    // function to set all fields as touched
    const setAllFieldsTouched = (fields: any, formikInstance: any) => {
        const touchedFields = fields.reduce(
            (acc: any, field: any) => ({
                ...acc,
                [field.name]: true,
            }),
            {},
        );
        formikInstance.setTouched(touchedFields);
    };

    const handleSave = () => {
        if (hasEmptyFields) {
            console.log('Some required fields are still empty.');

            // Mark empty fields as touched to show validation errors
            setAllFieldsTouched(systemDefinedFields, formikSystemDefined);
            setAllFieldsTouched(nonRepeatableFields, formikNonRepeatable);
            setAllFieldsTouched(repeatableFields, formikRepeatable);
            setOnEmptySave(true);
            // setDialogOpen(true);
        } else {
            setOnEmptySave(false);
            setDialogOpen(true);

            //router.push(paths.dashboard.locations.summary.index);
        }
    };

    const handleDialogClose = () => {
        setDialogOpen(false);
    };


    const mapFormDataToPayload = () => {
        const sections = userDefinedSections.map(section => {
            // Get all fields for this section
            const sectionFields = userDefinedFieldsFromAPI.filter(field => field.sectionId === section.id);
            const sectionRepeatable = section.isRepeatable;

            // Group fields by instance number
            const instanceGroups: { [instanceNumber: number]: FieldsMapperWithInstance[] } = {};
            sectionFields.forEach(field => {
                const instanceNum = field.instanceNumber || 1;
                if (!instanceGroups[instanceNum]) {
                    instanceGroups[instanceNum] = [];
                }
                instanceGroups[instanceNum].push(field);
            });

            // Create instances array
            const instances = Object.keys(instanceGroups)
                .map(Number)
                .sort((a, b) => a - b)
                .map(instanceNumber => {
                    const instanceFields = instanceGroups[instanceNumber];


                    // Map fields for this instance
                    const fields = instanceFields.map(field => {
                        var fieldValue;
                        if (sectionRepeatable) {

                            fieldValue = (formikRepeatable.values as FormikValuesExtended)[field.name + '_instance_' + instanceNumber];

                        } else {
                            fieldValue = (formikNonRepeatable.values as FormikValuesExtended)[field.name + '_instance_' + instanceNumber];

                        }

                        // Determine if this is a dropdown field
                        const isDropdownField = field.options && field.options.length > 0;
                        const isMediaField = field.typeId == FieldType.Document || field.typeId == FieldType.Picture;
                                    return {

                            locationFieldTemplateId: field.locationFieldTemplateId,
                            id: field.id,
                            value: (isDropdownField || isMediaField) ? null : fieldValue || null,
                            isNotApplicable: false,
                            dropdownValueIds: isDropdownField && fieldValue ? [fieldValue.id] : null,
                        };
                    });

                    // Get the instance ID from the first field in this instance group
                    const instanceId = instanceFields.length > 0 ? instanceFields[0].instanceId : '';

                    return {
                        instanceNumber: instanceNumber,
                        id: instanceId,
                        instanceName: instanceNumber > 1 ? `Instance ${instanceNumber}` : null,
                        isNotApplicable: false,
                        fields: fields,
                    };
                });

            return {
                locationSectionTemplateId: section.locationSectionTemplateId,
                id: section.id,
                isNotApplicable: false,
                instances: instances,
            };
        });

        return {
            sections: sections,
            locationCode: '',
            locationTypeId: '',
            locationCategoryId: '',
            latitude: 0,
            longitude: 0,
            address: '',
            regionId: null,
            cityId: null,
            stateId: null,
            ownerId: null,
            managerId: null,
            attachment: null,
            statusId: null,
        };
    };

    const handleSaveAnyway = async () => {
        // setEdit(false);
        // router.push(paths.dashboard.locations.summary.index);

        let payload: CreateLocationRequest = mapFormDataToPayload();

        /**
         *
         * @param fields
         * @param formikValues
         */
        const createMediaLockup = (fields: FieldsMapper[], formikValues: FormikValuesExtended) => {
            const allMediaFiles = fields
                .filter(x => x.typeId == FieldType.Document || x.typeId == FieldType.Picture)
                .map(field => {
                    const fieldValue = formikValues[field.name];
                    return fieldValue || [];
                });
            const concatenatedArray = allMediaFiles.flat();
            return concatenatedArray as MediaFile[];

        };

        // Create media lookup from Formik instances instead of stale state
        const createMediaLockupFromFormik = (fields: FieldsMapperWithInstance[], formikValues: FormikValuesExtended) => {
            const allMediaFiles = fields
                .filter(x => x.typeId == FieldType.Document || x.typeId == FieldType.Picture)
                .map(field => {
                    const fieldValue = formikValues[field.name + '_instance_' + (field.instanceNumber || 1)];
                    return fieldValue || [];
                });
            const concatenatedArray = allMediaFiles.flat();
            return concatenatedArray as MediaFile[];
        };

        const systemFieldMedia = createMediaLockup(systemDefinedFields, formikSystemDefined.values as FormikValuesExtended);
        const userFieldMediaNonRepeatable = createMediaLockupFromFormik(nonRepeatableFields, formikNonRepeatable.values as FormikValuesExtended);
        const userFieldMediaRepeatable = createMediaLockupFromFormik(repeatableFields, formikRepeatable.values as FormikValuesExtended);
        const userFieldMedia = [...userFieldMediaNonRepeatable, ...userFieldMediaRepeatable];

        const allFieldsMedia = [...systemFieldMedia, ...userFieldMedia];
        const responseUpdate = formikSystemDefined.values;

        payload.locationCode = responseUpdate['LocationCode'];
        payload.latitude = responseUpdate['Latitude'] ?? 0;
        payload.longitude = responseUpdate['Longitude'] ?? 0;
        payload.address = responseUpdate['Address'] ?? '';

        payload.regionId = responseUpdate['Region']?.id ?? null;
        payload.cityId = responseUpdate['City']?.id ?? null;
        payload.stateId = responseUpdate['State']?.id ?? null;
        payload.managerId = responseUpdate['Manager']?.id ?? null;
        payload.statusId = responseUpdate['Status']?.id ?? null;

        // payload.attachment = systemDefinedFields.find(x => x.name == 'Attachment')?.value?.toString();

        payload.id = currentLocationId;
        payload.locationTypeId = currentLocationDetails.locationTypeId;
        payload.locationCategoryId = currentLocationDetails.locationCategoryId;
        payload.locationMedia = allFieldsMedia;
        console.table(payload);

        try {
            const responseUpdateLocation = await locationsApi.updateLocation(currentLocationId, payload);
            console.info(responseUpdateLocation);
            showSnackbar('success', 'The location has been updated successfully.');
            localStorage.setItem('isEdit', JSON.stringify(false));
            

        } catch (error) {
            console.error('❌ Error fetching location details:', error);
            // Handle error appropriately

            const statusCode = error?.status;
            let errorData = error?.error || error?.message;

            if (statusCode == HttpStatusCode.BadRequest) {
                console.log(error);
                let errorMessage = 'Bad Request - Invalid data provided';

                if (errorData?.errors && Array.isArray(errorData.errors)) {
                    errorMessage = errorData.errors.join(', ');
                } else if (errorData?.message) {
                    errorMessage = errorData.message;
                } else if (typeof errorData === 'string') {
                    errorMessage = errorData;
                } else if (typeof errorData?.error === 'string') {
                    errorMessage = errorData.error;
                }

                showSnackbar('error', errorMessage);
            } else {
                const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
                showSnackbar('warning', errorMessage);
            }
        }


    };

    const handleFieldFilled = (label: string, isUserDefined: boolean, sectionName?: string, instanceNumber?: number) => {
        if (isUserDefined) {
            // Create the same field description format used in the empty fields logic
            let fieldDescription = label;
            if (sectionName) {
                fieldDescription += ` (${sectionName}`;
                if (instanceNumber && instanceNumber > 1) {
                    fieldDescription += ` - Instance ${instanceNumber}`;
                }
                fieldDescription += ')';
            }
            
            setEmptyUserDefinedFields(prevEmptyFields => prevEmptyFields.filter(field => field !== fieldDescription));
            setFilledUserDefinedFields(prevFilledFields => [...prevFilledFields, fieldDescription]);
        } else {
            setEmptyFields(prevEmptyFields => prevEmptyFields.filter(field => field !== label));
            setFilledFields(prevFilledFields => [...prevFilledFields, label]);
        }
    };
    const handleEnterPress = (label: string, value: any, index: number, isUserDefined: boolean) => (event: React.KeyboardEvent<HTMLInputElement>) => {
        // if (event.key === 'Enter') {
        //   if (value) {
        //     handleFieldFilled(label, isUserDefined);
        //     let fieldsArray = isUserDefined ? userDefinedFieldsFromAPI : locationInformationFields;
        //     if (isUserDefined) {
        //       const updatedFields = [...userDefinedFieldsFromAPI];
        //
        //       updatedFields[index].value = value;
        //       // setUserDefinedFields(updatedFields);
        //     } else {
        //       const updatedFields = [...locationInformationFields];
        //       updatedFields[index].value = value;
        //       setLocationInformationFields(updatedFields);
        //     }
        //
        //     let nextEmptyIndex = fieldsArray.findIndex((field, i) => i > index && (!field.value || (typeof field.value === 'string' && field.value.trim() === '')));
        //
        //     // If it's locationInformationFields and there's no next empty field in the current array,
        //     // look for the first empty field in userDefinedFields.
        //     if (nextEmptyIndex === -1 && !isUserDefined) {
        //       fieldsArray = userDefinedFields;
        //       nextEmptyIndex = fieldsArray.findIndex(field => !field.value || field.value?.trim() === '');
        //       isUserDefined = true;
        //     }
        //
        //     if (nextEmptyIndex !== -1) {
        //       const nextEmptyField = fieldsArray[nextEmptyIndex];
        //       const nextEmptyFieldName = nextEmptyField.name;
        //       // Use a slight delay to ensure the DOM is ready
        //       setTimeout(() => {
        //         const nextFieldInput = document.getElementsByName(nextEmptyFieldName)[0];
        //         if (nextFieldInput) {
        //           nextFieldInput.focus();
        //         }
        //       }, 0);
        //     }
        //   } else {
        //     // If value does not exist, set the updated array values
        //     if (isUserDefined) {
        //       const updatedFields = [...userDefinedFields];
        //
        //       updatedFields[index].value = value;
        //       setUserDefinedFields(updatedFields);
        //     } else {
        //       const updatedFields = [...locationInformationFields];
        //       updatedFields[index].value = value;
        //       setLocationInformationFields(updatedFields);
        //     }
        //     // If value does not exist, remove the last index from the filled fields array
        //     if (isUserDefined) {
        //       setFilledUserDefinedFields(prevFilledFields => {
        //         if (prevFilledFields.length > 0) {
        //           return prevFilledFields.slice(0, prevFilledFields.length - 1);
        //         }
        //         return prevFilledFields;
        //       });
        //     } else {
        //       setFilledFields(prevFilledFields => {
        //         if (prevFilledFields.length > 0) {
        //           return prevFilledFields.slice(0, prevFilledFields.length - 1);
        //         }
        //         return prevFilledFields;
        //       });
        //     }
        //   }
        // }
    };

    const handleFieldBlur = (label: string, value: any, index: number, isUserDefined: boolean) => {
        // if (value) {
        //   handleFieldFilled(label, isUserDefined);
        //   if (isUserDefined) {
        //     const updatedFields = [...userDefinedFields];
        //
        //     updatedFields[index].value = value;
        //     setUserDefinedFields(updatedFields);
        //   } else {
        //     const updatedFields = [...locationInformationFields];
        //     updatedFields[index].value = value;
        //     setLocationInformationFields(updatedFields);
        //   }
        // } else {
        //   // If value does not exist, set the updated array values
        //   if (isUserDefined) {
        //     const updatedFields = [...userDefinedFields];
        //
        //     updatedFields[index].value = value;
        //     setUserDefinedFields(updatedFields);
        //   } else {
        //     const updatedFields = [...locationInformationFields];
        //     updatedFields[index].value = value;
        //     setLocationInformationFields(updatedFields);
        //   }
        //   // If value does not exist, remove the last index from the filled fields array
        //   if (isUserDefined) {
        //     setFilledUserDefinedFields(prevFilledFields => {
        //       if (prevFilledFields.length > 0) {
        //         return prevFilledFields.slice(0, prevFilledFields.length - 1);
        //       }
        //       return prevFilledFields;
        //     });
        //   } else {
        //     setFilledFields(prevFilledFields => {
        //       if (prevFilledFields.length > 0) {
        //         return prevFilledFields.slice(0, prevFilledFields.length - 1);
        //       }
        //       return prevFilledFields;
        //     });
        //   }
        // }
    };

    useEffect(() => {
        if (isMounted()) {
            setComponent(
                <NavInfo
                    title={
                        <>
                            <Stack direction="row" justifyItems="center" alignItems="center" gap={1}>
                                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize="small"/>}>
                                    <Link color="text.primary" component={RouterLink}
                                          href={paths.dashboard.locations.index} variant="h2">
                                        Locations
                                    </Link>
                                    <Link
                                        color="text.primary"
                                        variant="h2"
                                        sx={{
                                            textDecoration: 'none !important',
                                            fontWeight: 'bold',
                                        }}
                                    >
                                        <Stack direction="row" justifyItems="center" alignItems="center" gap={2}>
                                            <Typography
                                                sx={{
                                                    fontWeight: 700,
                                                    fontSize: '20px',
                                                }}
                                            >
                                                {currentLocationName}
                                            </Typography>
                                        </Stack>
                                    </Link>
                                </Breadcrumbs>
                                <FavIcon/>
                            </Stack>
                        </>
                    }
                    showProjectInfo={false}
                />,
            );
        }


        const emptyLocationFields = locationInformationFields
            .filter(field => (field.value === '' || field.value === null || field.value === undefined) && field.required) // Filter based on both conditions
            .map(field => field.label); // Map each filtered field to its label
        setEmptyFields(emptyLocationFields);
        
        
        const emptyUserFields = userDefinedFieldsFromAPI
            .filter(field => (field.value === '' || field.value === null || field.value === undefined) && field.required)
            .map(field => {
                // Create descriptive field name with section and instance context
                let fieldDescription = field.label;
                
                if (field.sectionName) {
                    fieldDescription += ` (${field.sectionName}`;
                    
                    if (field.instanceNumber && field.instanceNumber > 1) {
                        fieldDescription += ` - Instance ${field.instanceNumber}`;
                    }
                    
                    fieldDescription += ')';
                }
                
                return fieldDescription;
            });
        setEmptyUserDefinedFields(emptyUserFields);
        

        if (hasEmptyFields && isEdit && onEmptySave) {
            setOnEmptySave(true);
        } else {
            setOnEmptySave(false);
        }
    }, [
        isMounted,
        setComponent,
        isEdit,
        onEmptySave,
        hasEmptyFields,
        locationInformationFields,
        userDefinedFieldsFromAPI,
        currentLocationName,
        // emptyFields,
        // emptyUserDefinedFields,
    ]);

    const onSubmit = async (values: any, helpers: FormikHelpers<any>) => {
        return;
    };

    // Formik for System-Defined Fields
    const formikSystemDefined = useFormik({
        initialValues: {},
        onSubmit,
    });

    // Formik for Non-Repeatable User-Defined Sections
    const formikNonRepeatable = useFormik({
        initialValues: {},
        onSubmit,
    });

    // Formik for Repeatable User-Defined Sections
    const formikRepeatable = useFormik({
        initialValues: {},
        onSubmit,
    });

    // Check if any Formik instance is dirty (has unsaved changes)
    const isAnyFormikDirty = formikSystemDefined.dirty || formikNonRepeatable.dirty || formikRepeatable.dirty;

    // Initialize formikSystemDefined with system-defined fields
    useEffect(() => {
        if (systemDefinedFields.length > 0) {
            const formikValues = systemDefinedFields.reduce((acc, field) => {
                acc[field.name] = field.value || '';
                return acc;
            }, {} as any);

            console.log('🔧 Initializing formikSystemDefined with values:', formikValues);
            formikSystemDefined.setValues(formikValues);
            formikSystemDefined.setTouched({});
            formikSystemDefined.setErrors({});
        }
    }, [systemDefinedFields]);

    // Initialize formikNonRepeatable with non-repeatable section fields
    useEffect(() => {
        if (nonRepeatableFields.length > 0) {
            const formikValues = nonRepeatableFields.reduce((acc, field) => {
                // Create unique key for each field including instance number
                const fieldKey = `${field.name}_instance_${field.instanceNumber}`;
                acc[fieldKey] = field.value || '';
                return acc;
            }, {} as any);

            console.log('🔧 Initializing formikNonRepeatable with values:', formikValues);
            formikNonRepeatable.setValues(formikValues);
            formikNonRepeatable.setTouched({});
            formikNonRepeatable.setErrors({});
        }
    }, [nonRepeatableFields]);

    // Initialize formikRepeatable with repeatable section fields
    useEffect(() => {
        if (repeatableFields.length > 0) {
            const formikValues = repeatableFields.reduce((acc, field) => {
                // Create unique key for each field including instance number
                const fieldKey = `${field.name}_instance_${field.instanceNumber}`;
                acc[fieldKey] = field.value || '';
                return acc;
            }, {} as any);

            console.log('🔧 Initializing formikRepeatable with values:', formikValues);
            formikRepeatable.setValues(formikValues);
            formikRepeatable.setTouched({});
            formikRepeatable.setErrors({});
        }
    }, [repeatableFields]);
    return (
        <>
            <Grid container spacing={2}>
                <Grid lg={onEmptySave ? 9 : 12} md={12}>
                    <Scrollbar
                        sx={{
                            maxHeight: isEdit ? (tabletSize ? 'calc(100vh - 260px)' : 'calc(100vh - 170px)') : tabletSize ? 'calc(100vh - 200px)' : 'calc(100vh - 111px)',
                            overflowX: 'hidden',
                        }}
                        autoHide={true}
                    >
                        <Stack width={'100%'} mt={2} alignItems="center" justifyContent="space-between" direction="row"
                               mb={2}
                               px={1}>
                            <Stack spacing={0.5}>
                                <Typography variant="h6">{loading ?
                                    <Skeleton height={30} width={150}/> : 'Location Details'}</Typography>
                                <Typography variant="body2">{loading ?
                                    <Skeleton width={250}/> : 'View comprehensive location details'}</Typography>
                            </Stack>
                            {!isEdit && (
                                <Stack gap={2} sx={{flexDirection: 'row'}}>
                                    {loading ? (
                                        <Skeleton width={90} height={60}/>
                                    ) : (
                                        <Button
                                            startIcon={
                                                <SvgIcon>
                                                    <FontAwesomeIcon icon={isEdit ? faCheck : faPenToSquare}/>
                                                </SvgIcon>
                                            }
                                            variant={isEdit ? 'contained' : 'outlined'}
                                            onClick={() => {
                                                handleEdit();
                                            }}
                                        >
                                            {isEdit ? 'Done' : 'Edit'}
                                        </Button>
                                    )}
                                    {loading ? (
                                        <Skeleton width={110} height={60}/>
                                    ) : (
                                        <Button
                                            aria-controls="simple-menu"
                                            aria-haspopup="true"
                                            endIcon={
                                                <SvgIcon>
                                                    <ChevronDownIcon/>
                                                </SvgIcon>
                                            }
                                            variant="outlined"
                                            onClick={handleClick}
                                        >
                                            Actions
                                        </Button>
                                    )}
                                    <Menu id="simple-menu" anchorEl={anchorEl} keepMounted open={Boolean(anchorEl)}
                                          onClose={handleClose}>
                                        {!showData && hasEmptyFields && (
                                            <MenuItem
                                                onClick={() => {
                                                    handleData();
                                                    handleClose();
                                                }}
                                            >
                                                Show Empty Fields
                                            </MenuItem>
                                        )}
                                        {showData && hasEmptyFields && (
                                            <MenuItem
                                                onClick={() => {
                                                    handleData();
                                                    handleClose();
                                                }}
                                            >
                                                Hide Empty Fields
                                            </MenuItem>
                                        )}
                                        <MenuItem
                                            onClick={() => {
                                                handleClose();
                                                setDeleteOpen(true);
                                            }}
                                        >
                                            Delete
                                        </MenuItem>
                                    </Menu>
                                </Stack>
                            )}
                        </Stack>
                        <Grid container spacing={4}>
                            <Grid xl={12} lg={12} sx={{margin: '0 auto'}}>
                                <Card>
                                    <CardContent
                                        sx={{
                                            '&.MuiCardContent-root': {
                                                padding: '24px ',
                                            },
                                        }}
                                    >
                                        <Stack>
                                            <Typography variant="h6">{loading ?
                                                <Skeleton width={150}
                                                          height={30}/> : 'Location Information'}</Typography>
                                            <Typography variant="body2">
                                                {loading ? <Skeleton width={300}
                                                                     height={30}/> : 'The system-defined fields containing essential location details'}
                                            </Typography>
                                        </Stack>
                                        <Grid mt={1} container spacing={3}>
                                            <Grid xs={12} md={12}>
                                                <Stack spacing={2}>
                                                    <Grid container spacing={3}>
                                                        {/*<code>{JSON.stringify(systemDefinedFields)}</code>*/}

                                                        {systemDefinedFields.map((field, index) => {
                                                            return (

                                                                <CustomEditableInputFields
                                                                    loadingState={loading}
                                                                    id={field.id}
                                                                    key={index}
                                                                    inputLabel={field?.label}
                                                                    value={(formikSystemDefined.values as FormikValuesExtended)[field.name]}
                                                                    inputFieldName={field?.name}
                                                                    required={field?.required}
                                                                    readOnly={isEdit}
                                                                    gridWidthLG={6}
                                                                    gridWidthMD={6}
                                                                    onEnterPress={handleEnterPress(field?.label, field?.value, index, false)}
                                                                    onChange={event => {
                                                                        formikSystemDefined.handleChange(event);
                                                                        handleFieldBlur(field?.label, event.target.value, index, false);
                                                                    }}
                                                                    onBlur={formikSystemDefined.handleBlur}
                                                                    error={(formikSystemDefined.touched as FormikValuesExtended)[field.name]}
                                                                    options={field?.options}
                                                                    freeSolo={field?.freeSolo}
                                                                    onInputChange={field?.freeSolo ? handleInputChange : undefined}
                                                                    onClearInput={field?.freeSolo ? handleClearInput : undefined}
                                                                    type={field?.type}
                                                                    typeId={field?.typeId}
                                                                    validationPattern={field?.validationPattern}
                                                                    isDisable={!isEdit}
                                                                    allowMultiSelect={field?.allowMultiSelect}

                                                                    onDropdownChange={(newValue) => {
                                                                                                                                    console.log('🔸 System field dropdown changed:', field?.name, newValue);
                                                                        // Update Formik with the dropdown selection
                                                                        formikSystemDefined.setFieldValue(field?.name, newValue);
                                                                    }}
                                                                />


                                                            );
                                                        })}
                                                    </Grid>
                                                </Stack>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                        {/* NON-REPEATABLE User Defined Sections */}
                        {userDefinedSections
                            .filter(section => section.isRepeatable === false)
                            .map((section, sectionIndex) => {
                                // Group fields by instance number for this section
                                const sectionFields = userDefinedFieldsFromAPI.filter(field => field.sectionId === section.id);

                                if (sectionFields.length === 0 && section.instances && section.instances.length === 0) return null;

                                // Get instances from the section
                                const instances = section.instances || [];

                                return (
                                    <React.Fragment key={section.id}>
                                        {instances.map((instance, instanceIndex) => {
                                            // Get fields for this specific instance
                                            const instanceFields = sectionFields.filter(field => field.instanceNumber === instance.instanceNumber);

                                            return (
                                                <Grid container spacing={4} mt={instanceIndex === 0 ? 0 : 2}
                                                      key={`${section.id}-instance-${instance.instanceNumber}`}>
                                                    <Grid lg={12}>
                                                        <Card>
                                                            <CardContent
                                                                sx={{
                                                                    '&.MuiCardContent-root': {
                                                                        padding: '24px ',
                                                                    },
                                                                }}
                                                            >
                                                                <Stack>
                                                                    <Typography variant="h6">
                                                                        {loading ? (
                                                                            <Skeleton width={150} height={30}/>
                                                                        ) : (
                                                                            <>
                                                                                {section.displayName || section.sectionName} 
                                                                                {instance.instanceNumber && instance.instanceNumber > 1 && ` - Instance ${instance.instanceNumber}`}
                                                                            </>
                                                                        )}
                                                                    </Typography>
                                                                    <Typography variant="body2">
                                                                        {loading ? (
                                                                            <Skeleton width={300} height={30}/>
                                                                        ) : (
                                                                            section.hintText || 'Customized location details based on specific requirements'
                                                                        )}
                                                                    </Typography>
                                                                </Stack>
                                                                <Grid mt={1} container spacing={3}>
                                                                    <Grid xs={12} md={12}>
                                                                        <Stack spacing={2}>
                                                                            <Grid container spacing={3}>
                                                                                {instanceFields.map((field, fieldIndex) => {
                                                                                    // Create unique field name with instance number
                                                                                    const uniqueFieldName = `${field.name}_instance_${instance.instanceNumber}`;
                                                                                    return (
                                                                                        <CustomEditableInputFields
                                                                                            loadingState={loading}
                                                                                            id={field.id}
                                                                                            key={`${section.id}-${field.id}-instance-${instance.instanceNumber}-field-${fieldIndex}`}
                                                                                            inputLabel={field?.label}
                                                                                            value={(formikNonRepeatable.values as FormikValuesExtended)[uniqueFieldName]}
                                                                                            inputFieldName={uniqueFieldName}
                                                                                            required={field?.required}
                                                                                            readOnly={isEdit}
                                                                                            gridWidthLG={4}
                                                                                            gridWidthMD={6}
                                                                                            onEnterPress={handleEnterPress(field?.label, field?.value, fieldIndex, true)}
                                                                                            onChange={event => {
                                                                                                formikNonRepeatable.handleChange(event);
                                                                                                handleFieldBlur(field?.label, event.target.value, fieldIndex, true);
                                                                                            }}
                                                                                            onBlur={formikNonRepeatable.handleBlur}
                                                                                            error={(formikNonRepeatable.touched as FormikValuesExtended)[uniqueFieldName]}
                                                                                            options={field?.options}
                                                                                            isMaxLength={!!field.maxLength}
                                                                                            maxLength={field?.maxLength}
                                                                                            type={field?.type}
                                                                                            typeId={field?.typeId}
                                                                                            validationPattern={field?.validationPattern}
                                                                                            isDisable={!isEdit}
                                                                                            allowMultiSelect={field?.allowMultiSelect}

                                                                                            onDropdownChange={(newValue) => {
                                                                                                console.log('🔸 Non-repeatable field dropdown changed:', uniqueFieldName, newValue);
                                                                                                formikNonRepeatable.setFieldValue(uniqueFieldName, newValue);
                                                                                            }}
                                                                                        />
                                                                                    );
                                                                                })}
                                                                            </Grid>
                                                                        </Stack>
                                                                    </Grid>
                                                                </Grid>
                                                            </CardContent>
                                                        </Card>
                                                    </Grid>
                                                </Grid>
                                            );
                                        })}
                                    </React.Fragment>
                                );
                            })}

                        {/* REPEATABLE User Defined Sections */}
                        {userDefinedSections
                            .filter(section => section.isRepeatable === true)
                            .map((section, sectionIndex) => {
                                // Group fields by instance number for this section
                                const sectionFields = userDefinedFieldsFromAPI.filter(field => field.sectionId === section.id);

                                if (sectionFields.length === 0 && section.instances && section.instances.length === 0) return null;

                                // Get instances from the section
                                const instances = section.instances || [];

                                return (
                                    <React.Fragment key={section.id}>
                                        {instances.map((instance, instanceIndex) => {
                                            // Get fields for this specific instance
                                            const instanceFields = sectionFields.filter(field => field.instanceNumber === instance.instanceNumber);
                                            let isFirstInstance = instance.instanceNumber == 1;

                                            return (
                                                <Grid container spacing={4} mt={instanceIndex === 0 ? 0 : 2}
                                                      key={`${section.id}-instance-${instance.instanceNumber}`}>
                                                    <Grid lg={12}>
                                                        <Card>
                                                            <CardContent
                                                                sx={{
                                                                    '&.MuiCardContent-root': {
                                                                        padding: '24px ',
                                                                    },
                                                                }}
                                                            >
                                                                <Stack>
                                                                    <Typography variant="h6">
                                                                        {loading ? (
                                                                            <Skeleton width={150} height={30}/>
                                                                        ) : (
                                                                            <>
                                                                                {section.displayName || section.sectionName} 
                                                                               
                                                                                {instance.instanceNumber && instance.instanceNumber > 1 && ` - Instance ${instance.instanceNumber}`}
                                                                                {isFirstInstance  && (
                                                                                    <IconButton
                                                                                        disabled={!isEdit}
                                                                                        onClick={() => createSectionInstance(section.id!, section)}
                                                                                        aria-label='add section instance'
                                                                                        size='small'
                                                                                        sx={{ ml: 1 }}
                                                                                    >
                                                                                        <AddCircleOutlineOutlinedIcon fontSize='inherit' />
                                                                                    </IconButton>
                                                                                )}
                                                                            </>
                                                                        )}
                                                                    </Typography>
                                                                    <Typography variant="body2">
                                                                        {loading ? (
                                                                            <Skeleton width={300} height={30}/>
                                                                        ) : (
                                                                            section.hintText || 'Customized location details based on specific requirements'
                                                                        )}
                                                                    </Typography>
                                                                </Stack>
                                                                <Grid mt={1} container spacing={3}>
                                                                    <Grid xs={12} md={12}>
                                                                        <Stack spacing={2}>
                                                                            <Grid container spacing={3}>
                                                                               Instance FIelds:  {JSON.stringify(instanceFields)}
                                                                               Instance:  {JSON.stringify(instances)}
                                                                                {instanceFields.map((field, fieldIndex) => {
                                                                                    // Create unique field name with instance number
                                                                                    const uniqueFieldName = `${field.name}_instance_${instance.instanceNumber}`;
                                                                                    return (
                                                                                        <CustomEditableInputFields
                                                                                            id={field.id}
                                                                                            loadingState={loading}
                                                                                            key={`${section.id}-${field.id}-instance-${instance.instanceNumber}-field-${fieldIndex}`}
                                                                                            inputLabel={field?.label}
                                                                                            value={(formikRepeatable.values as FormikValuesExtended)[uniqueFieldName]}
                                                                                            inputFieldName={uniqueFieldName}
                                                                                            required={field?.required}
                                                                                            readOnly={isEdit}
                                                                                            gridWidthLG={4}
                                                                                            gridWidthMD={6}
                                                                                            onEnterPress={handleEnterPress(field?.label, field?.value, fieldIndex, true)}
                                                                                            onChange={event => {
                                                                                                formikRepeatable.handleChange(event);
                                                                                                handleFieldBlur(field?.label, event.target.value, fieldIndex, true);
                                                                                            }}
                                                                                            onBlur={formikRepeatable.handleBlur}
                                                                                            error={(formikRepeatable.touched as FormikValuesExtended)[uniqueFieldName]}
                                                                                            options={field?.options}
                                                                                            isMaxLength={!!field.maxLength}
                                                                                            maxLength={field?.maxLength}
                                                                                            type={field?.type}
                                                                                            typeId={field?.typeId}
                                                                                            validationPattern={field?.validationPattern}
                                                                                            isDisable={!isEdit}
                                                                                            allowMultiSelect={field?.allowMultiSelect}

                                                                                            onDropdownChange={(newValue) => {
                                                                                                console.log('🔸 Repeatable field dropdown changed:', uniqueFieldName, newValue);
                                                                                                formikRepeatable.setFieldValue(uniqueFieldName, newValue);
                                                                                            }}
                                                                                        />
                                                                                    );
                                                                                })}
                                                                            </Grid>
                                                                        </Stack>
                                                                    </Grid>
                                                                </Grid>
                                                            </CardContent>
                                                        </Card>
                                                    </Grid>
                                                </Grid>
                                            );
                                        })}
                                    </React.Fragment>
                                );
                            })}
                        <Grid container spacing={4}>
                            <Grid lg={12} md={12} pb={0}>
                                <Card>
                                    <CardContent
                                        sx={{
                                            '&.MuiCardContent-root': {
                                                padding: '24px ',
                                            },
                                        }}
                                    >
                                        <Stack>
                                            <Typography variant="h6"> {loading ?
                                                <Skeleton width={150} height={30}/> : 'Location Map'}</Typography>
                                            <Typography variant="body2">
                                                {loading ? <Skeleton width={300}
                                                                     height={30}/> : 'Visualize location details on the map for enhanced geographical insights'}
                                            </Typography>
                                        </Stack>
                                        <Grid mt={1} container spacing={3}>
                                            <Grid xs={12} md={12}>
                                                <Stack
                                                    sx={{
                                                        width: '100%',
                                                        height: tabletSize ? '65vh' : '80vh',
                                                    }}
                                                >
                                                    <>
                                                        {loading ? (
                                                            <Skeleton width="100%" height={272}/>
                                                        ) : (
                                                            <iframe
                                                                src={
                                                                    'https://www.google.com/maps/embed/v1/place?key=' +
                                                                    googleMapsAPIKey +
                                                                    '&zoom=16&q=' +
                                                                    currentLatitude +
                                                                    ',' +
                                                                    currentLongitude
                                                                }
                                                                style={{
                                                                    width: '100%',
                                                                    height: tabletSize ? '115%' : '150%',
                                                                    objectFit: 'cover',
                                                                    borderRadius: '15px',
                                                                }}
                                                                loading="lazy"
                                                                frameBorder={0}
                                                                allowFullScreen
                                                                aria-hidden={false}
                                                                tabIndex={0}
                                                            />
                                                        )}
                                                    </>
                                                </Stack>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>
                    </Scrollbar>
                </Grid>

                {onEmptySave && (
                    <Grid lg={3}>
                        <Card
                            sx={{
                                width: '100%',
                                height: '98%',
                                backgroundColor: '#FFF8E8',
                                marginTop: 2,
                            }}
                        >
                            <CardContent sx={{padding: 3}}>
                                <Stack gap={3}>
                                    <Stack gap={1}>
                                        <SvgIcon sx={{height: '54px', width: '66px', color: '#FF4242'}}>
                                            <FontAwesomeIcon icon={faTriangleExclamation}/>
                                        </SvgIcon>
                                        <Stack>
                                            <Typography variant="h6" color={'#F04438'}>
                                                Required Data
                                            </Typography>
                                            <Typography variant="body2">Please complete all mandatory fields to
                                                proceed.</Typography>
                                            <Typography variant="body2" sx={{mt: '5px'}}>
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
                                            {/* System-defined fields */}
                                            {emptyFields.length > 0 && (
                                                <>
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#666', mb: 0.5 }}>
                                                        System Fields:
                                                    </Typography>
                                                    {emptyFields.map(field => (
                                                        // <CustomRouterLink key={field} href={`#${field}`}>
                                                            <Stack direction="row" gap={1} justifyItems="center"
                                                                   alignItems="center">
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        fontWeight: 500,
                                                                        textDecoration: 'none !important',
                                                                        color: '#333',
                                                                        '& .MuiTypography-root': {textDecoration: 'none !important'},
                                                                    }}
                                                                >
                                                                    • {field}
                                                                </Typography>
                                                            </Stack>
                                                        // </CustomRouterLink>
                                                    ))}
                                                </>
                                            )}
                                            
                                            {/* User-defined fields */}
                                            {emptyUserDefinedFields.length > 0 && (
                                                <>
                                                    {emptyFields.length > 0 && <Box sx={{ mt: 1 }} />}
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#666', mb: 0.5 }}>
                                                        Custom Fields:
                                                    </Typography>
                                                    {emptyUserDefinedFields.map(field => (
                                                        // <CustomRouterLink key={field} href={`#${field}`}>
                                                            <Stack direction="row" gap={1} justifyItems="center"
                                                                   alignItems="center">
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        fontWeight: 500,
                                                                        textDecoration: 'none !important',
                                                                        color: '#333',
                                                                        '& .MuiTypography-root': {textDecoration: 'none !important'},
                                                                    }}
                                                                >
                                                                    • {field}
                                                                </Typography>
                                                            </Stack>
                                                        // </CustomRouterLink>
                                                    ))}
                                                </>
                                            )}
                                        </Stack>
                                    </Scrollbar>
                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Box sx={{cursor: 'pointer'}}>
                                            <Stack direction="row" gap={0} justifyContent="center" alignItems="center">
                                                <IconButton>
                                                    <FontAwesomeIcon icon={faChevronLeft} fontSize="18px"/>
                                                </IconButton>
                                                <Typography variant="caption">Previous</Typography>
                                            </Stack>
                                        </Box>
                                        <Box sx={{cursor: 'pointer'}}>
                                            <Stack direction="row" gap={0} justifyContent="center" alignItems="center">
                                                <Typography variant="caption">Next</Typography>
                                                <IconButton>
                                                    <FontAwesomeIcon icon={faChevronRight} fontSize="18px"/>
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
            {isEdit && (
                <Grid
                    mt={2}
                    container
                    spacing={0}
                    sx={{
                        position: 'sticky',
                        bottom: 0,
                        width: '100%',
                        zIndex: 1,
                    }}
                >
                    <Grid mt={2} xl={12} lg={12} xs={12} sx={{margin: '0 auto'}} display="flex" gap={2}
                          justifyContent="flex-end">
                        <Button
                            variant="outlined"
                            onClick={() => {
                                setCancelDialogOpen(true);
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            aria-controls="simple-menu"
                            aria-haspopup="true"
                            variant="contained"
                            disabled={!isAnyFormikDirty}
                            onClick={() => {
                                handleSave();
                                //   setDialogOpen(true);
                            }}
                        >
                            Update
                        </Button>
                    </Grid>
                </Grid>
            )}
            {
                <CustomDialog
                    isOpen={isDialogOpen}
                    onClose={handleDialogClose}
                    icon={faTriangleExclamation}
                    iconBackgroundColor="#f79009"
                    title={'Save Location Details ?'}
                    content={'Are you sure you want to update Location details?'}
                    button1Text={'No'}
                    button2Text={'Yes'}
                    Button1={() => {
                        setDialogOpen(false);
                    }}
                    Button2={() => {
                        handleSaveAnyway();
                        //showSnackbar('success', 'There are empty fields in the location details!');
                        setDialogOpen(false);
                        // router.push(paths.dashboard.locations.summary.index);
                    }}
                />
            }

            <CustomDialog
                isOpen={isCancelDialogOpen}
                onClose={handleClose}
                icon={faTriangleExclamation}
                iconBackgroundColor="#f79009"
                title="Discard"
                content="Are you sure you want to discard the changes? All changes will be lost."
                button1Text="No"
                button2Text="Yes"
                Button1={handleClose}
                Button2={() => {
                    setOnEmptySave(false);
                    setEdit(false);
                    handleClose();
                }}
            />

            <CustomDialog
                isOpen={isDeleteOpen}
                onClose={handleDialogClose}
                icon={faTrash}
                iconBackgroundColor="#FF1100"
                title={'Delete Location ?'}
                // title={'Are you sure you want to delete the selected location(s)?'}
                content={
                    <>
                        <Typography variant="body2">Note: Deleting these location(s) will remove all the data associated
                            with them,
                            including:</Typography>
                        <Stack pl={2.3}>
                            <List sx={{listStyleType: 'disc', pt: 0}}>
                                <ListItem sx={{display: 'list-item', paddingLeft: '0px', paddingBottom: '0px'}}>
                                    <Typography variant="body2">Projects</Typography>
                                </ListItem>
                                <ListItem sx={{display: 'list-item', paddingLeft: '0px', paddingBottom: '0px'}}>
                                    <Typography variant="body2">Tickets</Typography>
                                </ListItem>
                                <ListItem sx={{display: 'list-item', paddingLeft: '0px', paddingBottom: '0px'}}>
                                    <Typography variant="body2">Assets</Typography>
                                </ListItem>
                                <ListItem sx={{display: 'list-item', paddingLeft: '0px', paddingBottom: '0px'}}>
                                    <Typography variant="body2">Media</Typography>
                                </ListItem>
                            </List>
                        </Stack>
                        <Typography variant="body2">
                            The location(s) will also not be seen on any dashboards or analytics and neither will they
                            appear in any
                            search or filters across the system
                        </Typography>
                    </>
                }
                button1Text={'No'}
                button2Text={'Yes'}
                Button1={() => {
                    setDeleteOpen(false);
                }}
                Button2={() => {
                    setDeleteOpen(false);
                    router.push(paths.dashboard.locations.index);
                }}
            />
        </>
    );
};

export default Page;
