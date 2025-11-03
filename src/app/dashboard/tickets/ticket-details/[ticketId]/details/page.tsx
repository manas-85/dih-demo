'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useFormik } from 'formik';
import { useParams } from 'next/navigation';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { paths } from 'src/paths';
import Grid from '@mui/material/Unstable_Grid2';
import {
  Avatar,
  Breadcrumbs,
  Card,
  Link,
  Skeleton,
  Stack,
  Typography,
  Tooltip,
  Autocomplete,
  TextField,
  Switch,
  FormControlLabel,
  Button,
  MenuItem,
  Select,
} from '@mui/material';
import { useDialog } from 'src/lib/hooks/use-dialog';
import {
  GridColDef,
  GridDensity,
  DataGridPremiumProps,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { TaskDetailsDrawer } from 'src/sections/dashboard/tickets/task-details-drawer';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {
  CustomGridTreeDataGroupingCell,
  CompletedCount,
} from 'src/custom-components/custom-grid-tree/customGridTreeDataGroupingCell';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-tickets';
import { combinedTicketsData } from '../tickets-tree-data/treeData';
import LightGallery from 'lightgallery/react';
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import { ticketDetailsApi } from '@/app/api/tickets/details';
import type {
  GetTicketFormDetailsResponse,
  FormSection,
  FormSectionInstance,
  FormFieldResponse,
  InputConfig,
} from 'src/types/ticket-details';
import type { UpdateTicketFormDataRequest } from 'src/types/ticket-details';
import { uuidv7 } from 'uuidv7';
import { DataTypeEnum } from '@/types/dataTypeEnum';

interface User {
  id: number;
  name: string;
}

const users: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Olivia Thomas' },
  { id: 3, name: 'Max Harris' },
  { id: 4, name: 'Simon Moore' },
  { id: 5, name: 'Zoe Jackson' },
];


const calculateCompletedCounts = (data: any[]): CompletedCount[] => {
  const result: CompletedCount[] = [];

  // Create a set to store unique parents
  const parentNodes = new Set();
  // Loop through each node and identify the parents
  data.forEach((node) => {
    const parentHierarchy = node.hierarchy[0];
    const subChildParentHierarchy = node.hierarchy[1]?.trim() || ''; // Second-level hierarchy, with default value

    if (
      (parentHierarchy && !parentNodes.has(parentHierarchy)) ||
      !parentNodes.has(subChildParentHierarchy)
    ) {
      // Filter the immediate children of the parent
      const childNodes = data.filter(
        (child) => child.hierarchy[0] === parentHierarchy && child.hierarchy.length > 1
      );

      // Calculate completed count for immediate children
      const completedCount = childNodes.filter((child) => child.status === 'completed').length;

      // Filter the immediate children of the parent
      const immediateChildNodes: any = data.filter(
        (child) =>
          child.hierarchy[1]?.trim() === subChildParentHierarchy && child.hierarchy.length > 2
      );

      // Calculate completed count for immediate children
      const subChildCompletedCount = immediateChildNodes.filter(
        (child: any) => child.status === 'completed'
      ).length;

      // const totalCount = childNodes.length;

      result.push({
        parentHierarchy: parentHierarchy || '', // Ensure valid string value
        subChildParentHierarchy,
        completedCount,
        subChildCompletedCount,
        // totalCount,
      });

      // Mark this parent as processed
      parentNodes.add(parentHierarchy);
      if (subChildParentHierarchy) {
        parentNodes.add(subChildParentHierarchy);
      }
    }
  });

  return result;
};

const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = (row) => row.hierarchy;

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const { showSnackbar } = useUI();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [response, setResponse] = useState<GetTicketFormDetailsResponse>(null);
  // state management

  const [isMilestoneView, setMilestoneView] = React.useState<boolean>(true);
  const [isResponsesView, setResponsesView] = React.useState<boolean>(false);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [isNotesSwitch, setNotesSwitch] = React.useState<boolean>(true);
  const [isCommentSwitch, setCommentSwitch] = React.useState<boolean>(false);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  
  const [density, setDensity] = React.useState<GridDensity>('standard');

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM';

  const [uploadFileStatus, setUploadFileStatus] = React.useState<boolean>(false);
  const [assigneeCount, setAssigneeCount] = React.useState<any | null>(null);

  const [tabValue, setTabValue] = React.useState(0);
  const [openMediaDrawer, setOpenMediaDrawer] = React.useState<boolean>(false);
  const [mediaEditRowId, setMediaEditRowId] = React.useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [itineraries, setItineraries] = useState<any[]>([]);
  const [ticketsData, setTicketsData] = useState(combinedTicketsData);
  const [dynamicItineraries, setDynamicItineraries] = useState<string[]>([]);
  const [ticketId, setTicketId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const params = useParams<{ ticketId: string }>();
  
  // Formik baseline and helpers
  const baselineRef = useRef<any>({});

  const buildFormValuesFromRows = (rows: any[]) => {
    const values: any = {};
    (rows || []).forEach((r: any) => {
      if (!r?.id) return;
      values[r.id] = {
        value: r.value,
        optionChoice: r.optionChoice,
        comments: r.comments,
        media: Array.isArray(r.media) ? r.media : [],
      };
    });
    return values;
  };

  const formik = useFormik<{ [rowId: string]: { value: any; optionChoice: any; comments: any; media: any[] } }>({
    initialValues: baselineRef.current,
    enableReinitialize: false,
    validate: (values) => {
      const errors: any = {};
      (ticketsData || []).forEach((row: any) => {
        const key = row.id;
        const v = values?.[key]?.value;
        const oc = values?.[key]?.optionChoice;
        if (row.valueMandatory) {
          const invalid = v === undefined || v === null || v === '' || v === '-' || v === 'N/A';
          if (invalid) {
            errors[key] = { ...(errors[key] || {}), value: 'Required' };
          }
        }
        if (row.optionChoiceMandatory) {
          const invalid = oc === undefined || oc === null || oc === '' || oc === '-';
          if (invalid) {
            errors[key] = { ...(errors[key] || {}), optionChoice: 'Required' };
          }
        }
      });
      return errors;
    },
    onSubmit: () => {},
  });

  // Temporary: build dummy GetTicketFormDetailsResponse matching our FormSection types
  const buildDummyFormDetails = (): GetTicketFormDetailsResponse => {
    return {
      ticketId: 'T-0001',
      ticketDisplayId: 'AT-000001',
      ticketTypeId: 'TT-OV',
      ticketTypeName: 'Overhaul',
      formConfigurationId: 'FC-001',
      formConfigurationName: 'Dummy Config',
      configurationVersion: 1,
      formConfigurationSnapshot: '{}',
      createdAt: new Date().toISOString(),
      createdBy: 'system',
      updatedAt: new Date().toISOString(),
      updatedBy: 'system',
      sections: [
        {
          sectionId: '019a344a-5133-72bf-96e2-94cde23d3e2f',
          sectionName: 'Section 1',
          displayName: 'Section 1',
          isRepeatable: false,
          sortOrder: 0,
          instances: [
            {
              instanceId: 'S1-I0',
              sectionInstanceId: 'S1-I0',
              instanceName: null,
              sortOrder: 0,
              fields: [
                {
                  fieldResponseId: '019a344b-ae52-7f35-9a38-6afd58452f55',
                  formFieldId: 'F-S1-2',
                  fieldName: 'Field 2',
                  displayName: 'Field 2',
                  sortOrder: 0,
                  inputConfigs: [
                    {
                      inputConfigId: '019a344b-ae51-7857-9481-10f7600843d9',
                      inputTypeGroup: 'OPTION_CHOICE',
                      dataTypeId: null,
                      dataTypeName: null,
                      dropdownGroupId: null,
                      dropdownGroupName: null,
                      dropdownGroup: [
                        {
                          id: '019a39f8-47f8-7c36-b8f5-ae8007ee5bfe',
                          groupName: 'Yes/No',
                          allowMultiSelect: false,
                          values: [
                            {
                              id: '019a39f8-47f8-7c36-b8f5-ae81575c58a1',
                              value: 'Yes',
                              displayText: 'Yes',
                              sortOrder: 1,
                              isActive: true
                            },
                            {
                              id: '019a39f8-47f8-7c36-b8f5-ae81575c58a2',
                              value: 'No',
                              displayText: 'No',
                              sortOrder: 0,
                              isActive: true
                            }
                          ]
                        }
                      ],
                      optionGroupId: '019a344b-ae52-7f35-9a38-6afb72ac8e83',
                      optionGroupName: 'Yes/No',
                      requirementLevel: 'required',
                      maxLength: null,
                      maxFiles: null,
                      maxDropdownSelections: null,
                      decimalPrecision: null,
                      configurationJson: '{"source":"custom","options":["Option 2"]}',
                      sortOrder: 0,
                    },
                  ],
                  valueData: null,
                  optionGroupValueId: null,
                  optionGroupValueText: null,
                  notesData: null,
                  dropdownSelections: [],
                  mediaFiles: [],
                  responseTags: [],
                  responseState: 'NotStarted',
                  isCompleted: true,
                  completedAt: null,
                  completedBy: null,
                },
                
                {
                  fieldResponseId: '019a344b-ae52-7f35-9a38-6afd58452f56',
                  formFieldId: 'F-S1-3',
                  fieldName: 'Field 3',
                  displayName: 'Field 3',
                  sortOrder: 0,
                  inputConfigs: [
                    {
                      inputConfigId: '019a344b-ae51-7857-9481-10f7600843d9',
                      inputTypeGroup: 'OPTION_CHOICE',
                      dataTypeId: null,
                      dataTypeName: null,
                      dropdownGroupId: null,
                      dropdownGroupName: null,
                      dropdownGroup: [
                        {
                          id: '019a39f8-47f8-7c36-b8f5-ae8007ee5bff',
                          groupName: 'Field 3 Options',
                          allowMultiSelect: false,
                          values: [
                            {
                              id: '019a39f8-47f8-7c36-b8f5-ae81575c58a2',
                              value: 'option 2',
                              displayText: 'option 2',
                              sortOrder: 0,
                              isActive: true
                            }
                          ]
                        }
                      ],
                      optionGroupId: '019a344b-ae52-7f35-9a38-6afb72ac8e83',
                      optionGroupName: 'Field 2 Options',
                      requirementLevel: 'optional',
                      maxLength: null,
                      maxFiles: null,
                      maxDropdownSelections: null,
                      decimalPrecision: null,
                      configurationJson: '{"source":"custom","options":["Option 2"]}',
                      sortOrder: 0,
                    },
                  ],
                  valueData: null,
                  optionGroupValueId: null,
                  optionGroupValueText: null,
                  notesData: null,
                  dropdownSelections: [],
                  mediaFiles: [],
                  responseTags: [],
                  responseState: 'NotStarted',
                  isCompleted: false,
                  completedAt: null,
                  completedBy: null,
                },
              ],
            },
          ],
        },
        {
          sectionId: '019a344a-7b00-771c-b030-02dc739d675b',
          sectionName: 'Section R',
          displayName: 'Section R',
          isRepeatable: true,
          sortOrder: 1,
          instances: [
            {
              instanceId: 'SR-I0',
              sectionInstanceId: 'SR-I0',
              instanceName: 'Trip 2',
              sortOrder: 0,
              fields: [
                {
                  fieldResponseId: '019a344b-0b6f-73ea-a746-ece60742e5d7',
                  formFieldId: 'F-SR-1',
                  fieldName: 'Field',
                  displayName: 'Field',
                  sortOrder: 0,
                  inputConfigs: [
                    {
                      inputConfigId: '019a344b-0b6f-73ea-a746-ece3e7e4b23e',
                      inputTypeGroup: 'VALUE',
                      dataTypeId: 4,
                      dataTypeName: 'Dropdown',
                      dropdownGroupId: '019a344b-0b6f-73ea-a746-ece4b93154bd',
                      dropdownGroupName: 'Field Options',
                      dropdownGroup: [
                        {
                          id: '019a39f8-47f8-7c36-b8f5-ae8007ee5bfd',
                          groupName: 'Field 1 Options',
                          allowMultiSelect: false,
                          values: [
                            {
                              id: '019a39f8-47f8-7c36-b8f5-ae81575c58a1',
                              value: 'option 1',
                              displayText: 'option 1',
                              sortOrder: 0,
                              isActive: true
                            }
                          ]
                        }
                      ],
                      optionGroupId: null,
                      optionGroupName: null,
                      requirementLevel: 'optional',
                      maxLength: null,
                      maxFiles: null,
                      maxDropdownSelections: null,
                      decimalPrecision: null,
                      configurationJson: '{"dataType":"dropdown","source":"custom"}',
                      sortOrder: 0,
                    },
                  ],
                  valueData: null,
                  optionGroupValueId: null,
                  optionGroupValueText: null,
                  notesData: null,
                  dropdownSelections: [],
                  mediaFiles: [],
                  responseTags: [],
                  responseState: 'NotStarted',
                  isCompleted: false,
                  completedAt: null,
                  completedBy: null,
                },
              ],
            },
            {
              instanceId: 'SR-I1',
              sectionInstanceId: 'SR-I1',
              instanceName: 'Trip 1',
              sortOrder: 1,
              fields: [
                {
                  fieldResponseId: '019a344b-AAAA-73ea-a746-ece60742e5d7',
                  formFieldId: 'F-SR-2',
                  fieldName: 'Return Date',
                  displayName: 'Return Date',
                  sortOrder: 0,
                  inputConfigs: [
                    {
                      inputConfigId: '019a344b-BBBB-73ea-a746-ece3e7e4b23e',
                      inputTypeGroup: 'VALUE',
                      dataTypeId: 2,
                      dataTypeName: 'Date',
                      dropdownGroupId: null,
                      dropdownGroupName: null,
                      dropdownGroup: [],
                      optionGroupId: null,
                      optionGroupName: null,
                      requirementLevel: 'optional',
                      maxLength: null,
                      maxFiles: null,
                      maxDropdownSelections: null,
                      decimalPrecision: null,
                      configurationJson: null,
                      sortOrder: 0,
                    },
                  ],
                  valueData: '2024-09-20',
                  optionGroupValueId: null,
                  optionGroupValueText: null,
                  notesData: null,
                  dropdownSelections: [],
                  mediaFiles: [],
                  responseTags: [],
                  responseState: 'Completed',
                  isCompleted: true,
                  completedAt: new Date().toISOString(),
                  completedBy: 'user@example.com',
                },
                {
                  fieldResponseId: '019a344b-AAAA-73ea-a746-ece60742e5d8',
                  formFieldId: 'F-SR-3',
                  fieldName: 'Field 3',
                  displayName: 'Field 3',
                  sortOrder: 0,
                  inputConfigs: [
                    {
                      inputConfigId: '019a344b-BBBB-73ea-a746-ece3e7e4b23e',
                      inputTypeGroup: 'VALUE',
                      dataTypeId: 2,
                      dataTypeName: 'Date',
                      dropdownGroupId: null,
                      dropdownGroupName: null,
                      dropdownGroup: [],
                      optionGroupId: null,
                      optionGroupName: null,
                      requirementLevel: 'optional',
                      maxLength: null,
                      maxFiles: null,
                      maxDropdownSelections: null,
                      decimalPrecision: null,
                      configurationJson: null,
                      sortOrder: 0,
                    },
                  ],
                  valueData: '2024-09-20',
                  optionGroupValueId: null,
                  optionGroupValueText: null,
                  notesData: null,
                  dropdownSelections: [],
                  mediaFiles: [],
                  responseTags: [],
                  responseState: 'Completed',
                  isCompleted: true,
                  completedAt: new Date().toISOString(),
                  completedBy: 'user@example.com',
                },
              ],
            },
          ],
        },
      ],
    };
  };

  const buildUpdateRequestFromRows = (rows: any[]): UpdateTicketFormDataRequest => {
    const bySection = new Map<string, any[]>();
    rows.forEach((r: any) => {
      if (Array.isArray(r.hierarchy) && r.hierarchy.length === 3) {
        const secId = r.sectionId as string;
        if (!bySection.has(secId)) bySection.set(secId, []);
        bySection.get(secId)!.push(r);
      }
    });

    const sections: any[] = [];
    bySection.forEach((sectionRows, secId) => {
      const byInstance = new Map<string, any[]>();
      sectionRows.forEach((r: any) => {
        const instLabel = r.hierarchy[1] as string;
        if (!byInstance.has(instLabel)) byInstance.set(instLabel, []);
        byInstance.get(instLabel)!.push(r);
      });

      byInstance.forEach((instanceRows, instLabel) => {
        const fields = instanceRows.map((r: any) => ({
          fieldResponseId: r.fieldResponseId || null,
          formFieldId: r.formFieldId,
          valueData: r.value === 'N/A' ? null : r.value,
          optionGroupValueId: null,
          notesData: r.comments || null,
          dropdownSelections: [],
          responseTags: [],
          mediaFiles: [],
          isCompleted: false,
          isDeleted: false,
        }));

        sections.push({
          sectionInstanceId: null,
          formSectionId: secId,
          instanceId: uuidv7(),
          instanceName: instLabel,
          sortOrder: 0,
          isDeleted: false,
          fields,
        });
      });
    });

    return { ticketId: ticketId, sections };
  };

  // Map API response (FormSection -> instances -> fields) to flat DataGrid rows
  const mapTicketFormDetailsToRows = (
    resp: GetTicketFormDetailsResponse
  ): any[] => {
    const rows: any[] = [];
    let autoId = 1;

    const getRequirement = (field: FormFieldResponse, group: InputConfig['inputTypeGroup']) => {
      const cfg = field.inputConfigs?.find((c) => c.inputTypeGroup === group);
      if (!cfg) return false;
      // Prefer config-level requirement; fallback to dropdownGroup requirement (if present)
      const cfgRequired = cfg.requirementLevel === 'required';
      const groupRequired = Array.isArray((cfg as any)?.dropdownGroup)
        ? (cfg as any)?.dropdownGroup?.[0]?.requirementLevel === 'required'
        : false;
      return cfgRequired || groupRequired;
    };

    const getFieldType = (field: FormFieldResponse) => {
      const valueCfg = field.inputConfigs?.find((c) => c.inputTypeGroup === 'VALUE');
      return valueCfg?.dataTypeName || 'Alphanumeric';
    };

    const getValueConfig = (field: FormFieldResponse) =>
      field.inputConfigs?.find((c) => c.inputTypeGroup === 'VALUE');

    const getOptionChoiceConfig = (field: FormFieldResponse) =>
      field.inputConfigs?.find((c) => c.inputTypeGroup === 'OPTION_CHOICE');

    const extractDropdownValues = (cfg: any) => {
      const group = cfg?.dropdownGroup;
      if (!group) return [];
      if (Array.isArray(group)) {
        const g = group[0];
        if (g?.values && Array.isArray(g.values)) {
          return g.values
            .filter((v: any) => v?.isActive !== false)
            .sort((a: any, b: any) => {
              const sa = typeof a.sortOrder === 'number' ? a.sortOrder : 0;
              const sb = typeof b.sortOrder === 'number' ? b.sortOrder : 0;
              return sa - sb;
            });
        }
      }
      return [];
    };

    const makeId = (sectionId: string, instanceId: string | null, field: FormFieldResponse) =>
      field.fieldResponseId || `${sectionId}-${instanceId ?? 'i0'}-${field.formFieldId}-${autoId++}`;

    const pushField = (
      hierarchy: string[],
      sectionId: string,
      instanceId: string | null,
      field: FormFieldResponse
    ) => {
      const valueCfg = getValueConfig(field);
      const optionCfg = getOptionChoiceConfig(field);
      const dataTypeId = valueCfg?.dataTypeId ?? null;
      const hasValueConfig = !!valueCfg;
      const hasOptionChoice = !!optionCfg;
      const hasNotesConfig = !!field.inputConfigs?.some((c) => c.inputTypeGroup === 'NOTES');
      const hasMediaConfig = !!field.inputConfigs?.some((c) => c.inputTypeGroup === 'MEDIA');
      const valueDropdownOptions = dataTypeId === 4 ? extractDropdownValues(valueCfg) : [];
      const optionChoiceOptions = extractDropdownValues(optionCfg);
      rows.push({
        id: makeId(sectionId, instanceId, field),
        hierarchy,
        sectionId,
        sectionInstanceId: instanceId,
        formFieldId: field.formFieldId,
        fieldResponseId: field.fieldResponseId,
        value: field.valueData ?? 'N/A',
        optionChoice: field.optionGroupValueText ?? '-',
        tags: (field.responseTags || []).map((t) => t.tagValue),
        comments: field.notesData ?? '',
        fieldType: getFieldType(field),
        dataTypeId,
        hasValueConfig,
        hasOptionChoice,
        hasNotesConfig,
        hasMediaConfig,
        valueDropdownOptions,
        optionChoiceOptions,
        responseState: field.responseState || 'NotStarted',
        valueMandatory: getRequirement(field, 'VALUE'),
        optionChoiceMandatory: getRequirement(field, 'OPTION_CHOICE'),
        videoCount: 0,
        imageCount: 0,
        documentCount: 0,
        audioCount: 0,
        status: (field.isCompleted || field.responseState === 'Completed')
          ? 'completed'
          : field.responseState === 'NotStarted'
          ? 'not-started'
          : 'in-progress',
        isCompleted: (field.isCompleted ?? false) || field.responseState === 'Completed',
        media: [],
        progress: '0',
        lastUpdated: [],
        ticketType: 'OV',
        time: null,
      });
    };

    (resp.sections || []).forEach((section: FormSection) => {
      const sectionLabel = section.displayName || section.sectionName || 'Section';
      const sectionId = section.sectionId;

      if (!section.isRepeatable) {
        const firstInstance: FormSectionInstance | undefined = section.instances?.[0];
        const fields = firstInstance?.fields || [];
        fields.forEach((field: FormFieldResponse) => {
          const fieldLabel = field.displayName || field.fieldName || 'Field';
          // Non-repeatable -> [Section, Field]
          pushField([sectionLabel, fieldLabel], sectionId, firstInstance?.sectionInstanceId || null, field);
        });
        return;
      }

      // Repeatable -> every instance is an itinerary level: [Section, InstanceName, Field]
      (section.instances || []).forEach((instance: FormSectionInstance, idx: number) => {
        const instanceLabel = instance.instanceName || `Instance ${idx}`;
        (instance.fields || []).forEach((field: FormFieldResponse) => {
          const fieldLabel = field.displayName || field.fieldName || 'Field';
          pushField(
            [sectionLabel, instanceLabel, fieldLabel],
            sectionId,
            instance.sectionInstanceId,
            field
          );
        });
      });
    });

    return rows;
  };

  const isSectionItinerary = (params: any, rows: any[]): boolean => {
    const depth = params?.rowNode?.depth ?? 0;
    const label = params?.formattedValue;
    if (!label || !Array.isArray(rows)) return false;
    if (depth !== 0) return false;
    return rows.some(
      (r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === label
    );
  };

  // API call
  const getTicketFormDetails = async () => {
    setLoading(true);
    try {
      // const response = await ticketDetailsApi.getTicketFormDetails(ticketId);
      // const rows = mapTicketFormDetailsToRows(response as GetTicketFormDetailsResponse);
      const response = buildDummyFormDetails();
      const rows = mapTicketFormDetailsToRows(response);
      setResponse(response);
      setTicketsData(rows);
      // Establish baseline initial values once on first load
      if (!baselineRef.current || Object.keys(baselineRef.current).length === 0) {
        baselineRef.current = buildFormValuesFromRows(rows);
        formik.resetForm({ values: baselineRef.current });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params?.ticketId) {
      setTicketId(params.ticketId);
      getTicketFormDetails();
    }
  }, [params?.ticketId]);

  // Keep Formik values in sync with current grid values
  useEffect(() => {
    const currentValues = buildFormValuesFromRows(ticketsData);
    formik.setValues(currentValues, false);
  }, [ticketsData]);

  const validateNumeric = (value: string) => !isNaN(Number(value));

  const dataGridStylesListView = (theme: any) => ({
    '& .edited-cell': {
      backgroundColor: '#EDFCF2',
    },
    '& .MuiDataGrid-row:hover .row-hover-icon': {
      opacity: 1, // Show the icon on row hover
    },
    // Subtle, square focus ring that aligns with cell edges
    '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': {
      outline: 'none',
    },
    '& .MuiDataGrid-cell:hover': {
      position: 'relative',
      zIndex: 1,
    },
    '& .MuiDataGrid-cell:focus-within': {
      boxShadow: 'none',
      outline: `1px solid ${theme.palette.primary.main}`,
      outlineOffset: '-1px',
      borderRadius: 0,
      position: 'relative',
      zIndex: 2,
    },
    '& .MuiDataGrid-cell--editing': {
      boxShadow: 'none',
      outline: `1px solid ${theme.palette.primary.main}`,
      outlineOffset: '-1px',
      borderRadius: 0,
      position: 'relative',
      zIndex: 2,
    },
    // Keep editor outlines consistent but not pill-shaped
    '& .MuiOutlinedInput-root': {
      borderRadius: 4,
    },
    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: theme.palette.primary.main,
      borderWidth: 1,
    },
  });

  // Calculate completed child counts
  const completedTicketsCount = calculateCompletedCounts(ticketsData);

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const handleClose = () => {
    console.log('Close Drawer');
    setOpenMediaDrawer(false);
    setAnchorEl(null);
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    if (typeof name !== 'string' || !name.trim()) {
      return ''; // Return an empty string if name is undefined or not a string
    }

    const nameParts = name.split(' ');
    return nameParts.map((part: any) => part.trim()[0]?.toUpperCase() || '').join('');
  };

  // light gallery
  const lightGallery = useRef<any>(null);
  const [dynamicEl, setDynamicEl] = useState([]);

  // Function to update dynamicEl based on row.media
  const updateDynamicEl = (media: any) => {
    const updatedDynamicEl = media.map((item: any) => ({ src: item, thumb: item }));
    setDynamicEl(updatedDynamicEl);
  };

  const onInit = useCallback((detail: any) => {
    if (detail) {
      lightGallery.current = detail.instance;
    }
  }, []);

  // renderer function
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

  const renderEditCell = (params: any) => {
    // const fieldType = params.row.fieldType; // Assuming fieldType is in the row data
    const dataTypeId = params?.row?.dataTypeId;
    if (loading) {
      return <Skeleton width={130} />;
    }

    switch (dataTypeId) {
      case DataTypeEnum.Text:
        return (
          <TextField
            value={params.value}
            onChange={(e) => {
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              });
              formik.setFieldValue(`${params.id}.value`, e.target.value, true);
            }}
            fullWidth
          />
        );

      case DataTypeEnum.Dropdown:
        return (
          <Select
            value={params.value}
            onChange={(e) => {
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              });
              formik.setFieldValue(`${params.id}.value`, e.target.value, true);
            }}
            fullWidth
            autoFocus
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onClose={(e) => e.stopPropagation()}
          >
            <MenuItem value="-">-</MenuItem>
            {(Array.isArray(params?.row?.valueDropdownOptions)
              ? params.row.valueDropdownOptions
              : []
            ).map((opt: any) => (
              <MenuItem key={opt.id || opt.value} value={opt.value || opt.displayText}>
                {opt.displayText || opt.value}
              </MenuItem>
            ))}
          </Select>
        );

      // case 'Assignee Dropdown':
        // return (
        //   <Autocomplete
        //     className="selectAssigneeAutocomplete"
        //     options={users}
        //     sx={{ width: '100%' }}
        //     getOptionLabel={(user) => user.name}
        //     value={assigneeCount || null}
        //     onChange={(event: any, newValue: any | null) => {
        //       setAssigneeCount(newValue);
        //       params.api.setEditCellValue({
        //         id: params.id,
        //         field: params.field,
        //         value: newValue ? newValue.name : '',
        //       });
        //       formik.setFieldValue(`${params.id}.value`, newValue ? newValue.name : '', true);
        //     }}
        //     isOptionEqualToValue={(option, value) => option.id === value?.id}
        //     renderOption={renderOption}
        //     renderInput={(params) => (
        //       <TextField
        //         {...params}
        //         InputProps={{
        //           ...params.InputProps,
        //           startAdornment: assigneeCount ? (
        //             <Avatar
        //               sx={{
        //                 width: 24,
        //                 height: 24,
        //                 backgroundColor:
        //                   avatarBackgroundColors.find((color) => color.id === assigneeCount.id)
        //                     ?.color || '#FFFFFF',
        //               }}
        //             >
        //               {generateAvatarInitials(assigneeCount.name)}
        //             </Avatar>
        //           ) : null,
        //         }}
        //         placeholder="Select Assignee"
        //       />
        //     )}
        //   />
        // );

      case DataTypeEnum.Date:
        return (
          <DatePicker
            value={params.value ? new Date(params.value) : null}
            onChange={(newValue: any) => {
              if (newValue) {
                // Update the date (value field)
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'value',
                  value: newValue,
                });
                formik.setFieldValue(`${params.id}.value`, newValue, true);
              }
            }}
            slots={{ textField: TextField }} // Use slots instead of renderInput
            slotProps={{
              textField: {
                fullWidth: true,
                autoFocus: true, // Ensure focus when editing starts
                placeholder: !params.value ? 'N/A' : '', // Set 'N/A' when no date is selected
              },
            }}
            //open // Ensures the picker opens automatically when editing starts
          />
        );

      case DataTypeEnum.DateTime:
        return (
          <DateTimePicker
            value={params.value ? new Date(params.value) : null}
            onChange={(newValue: any) => {
              if (newValue) {
                // Update the date (value field)
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'value',
                  value: newValue,
                });
                formik.setFieldValue(`${params.id}.value`, newValue, true);

                // Extract and update the time field
                const timeString = newValue.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                });
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'time',
                  value: timeString,
                });
              }
            }}
            slots={{ textField: TextField }} // Use slots instead of renderInput
            slotProps={{
              textField: {
                fullWidth: true,
                autoFocus: true, // Ensure focus when editing starts
                placeholder: !params.value ? 'N/A' : '', // Set 'N/A' when no date is selected
              },
            }}
            //open // Ensures the picker opens automatically when editing starts
          />
        );

      // case DataTypeEnum.WholeNumber:
        // return (
        //   <TextField
        //     type="number"
        //     value={params.value}
        //     onChange={(e) => {
        //       params.api.setEditCellValue({
        //         id: params.id,
        //         field: params.field,
        //         value: e.target.value,
        //       });
        //       formik.setFieldValue(`${params.id}.value`, e.target.value, true);
        //     }}
        //     fullWidth
        //   />
        // );

      // case DataTypeEnum.Email:
      //   return (
      //     <TextField
      //       type="email"
      //       value={params.value}
      //       onChange={(e) => {
      //         params.api.setEditCellValue({
      //           id: params.id,
      //           field: params.field,
      //           value: e.target.value,
      //         });
      //         formik.setFieldValue(`${params.id}.value`, e.target.value, true);
      //       }}
      //       fullWidth
      //     />
      //   );

      case DataTypeEnum.Decimal: // New case for decimal numbers
        return (
          <TextField
            type="number"
            value={params.value}
            onChange={(e) => {
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              });
              formik.setFieldValue(`${params.id}.value`, e.target.value, true);
            }}
            inputProps={{ step: '0.01' }} // Allows decimal values
            fullWidth
          />
        );

      default:
        return (
          <TextField
            value={params.value}
            onChange={(e) => {
              params.api.setEditCellValue({
                id: params.id,
                field: params.field,
                value: e.target.value,
              });
              formik.setFieldValue(`${params.id}.value`, e.target.value, true);
            }}
            fullWidth
            autoFocus // Ensure focus when editing starts
          />
        );
    }
  };

  const renderCell = (params: any) => {
    // console.log('params', params);
    const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
    if (params.field === 'value' && !params?.row?.hasValueConfig) {
      if (!isLeaf) return null;
      return (
        <Tooltip title="Not configured">
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            Not configured
          </Typography>
        </Tooltip>
      );
    }
    const time = params.row.value
      ? new Date(params.row.value).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })
      : params.row.time; // Fallback to the stored time

    // For "Assignee Dropdown" case
    if (params.row.fieldType === 'Assignee Dropdown' && params.value) {
      return (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
        >
          <>
            <Avatar
              sx={{
                width: 24,
                height: 24,
                backgroundColor:
                  avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                  '#F9EBB2',
              }}
            >
              {generateAvatarInitials(params.value)}
            </Avatar>
            <Typography
              variant="body2"
              sx={{ fontWeight: 500 }}
            >
              {params.value}
            </Typography>
          </>
        </Stack>
      );
    }

    return (
      <>
        {loading ? (
          <Skeleton width={130} />
        ) : (
          <Typography
            variant="body2"
            color={
              (params.value === '-' || params.value === 'N/A') &&
              params.row.valueMandatory === false
                ? 'text.secondary'
                : (params.value === '-' || params.value === 'N/A') &&
                  params.row.valueMandatory === true &&
                  isMilestoneView === true
                ? 'error.main'
                : 'text.primary'
            }
            sx={{
              fontWeight:
                params.value === '-' || params.value === 'N/A'
                  ? isMilestoneView === true
                    ? 600
                    : 300
                  : 500,
            }}
          >
            {/* Display 'Select Value' if no value is present */}
            {/* Display 'N/A' if no Date | Date-Time type filed value is present */}
            {
              (params.value === '-' || params.value === 'N/A') &&
              params.row.valueMandatory === false
                ? 'Select Value'
                : (params.value === '-' || params.value === 'N/A') &&
                  params.row.valueMandatory === true
                ? 'Select Value *'
                : params.row.fieldType === 'Date' && params.value === 'N/A'
                ? params.value // Show 'N/A' if the field type is 'Date' and the value is 'N/A'
                : params.row.fieldType === 'Date' && params.value
                ? formatCustomCompleteDate(params.value, storedDateFormat) // Format the date if a valid date value is present
                : params.row.fieldType === 'Date-Time' && params.value === 'N/A'
                ? params.value
                : params.row.fieldType === 'Date-Time' && params.value
                ? `${formatCustomCompleteDate(params.value, storedDateFormat)} - ${formatCustomTime(
                    time,
                    storedTimeFormat
                  )}` // Format both date and time for 'Date-Time'
                : params.value // Default case, just return the value
            }
            {/* {params.value === '-'
              ? 'Select Value'
              : params.row.fieldType === 'Date'
              ? formatCustomCompleteDate(params.value, storedDateFormat) // Format date for 'Date' type
              : params.row.fieldType === 'Date-Time'
              ? `${formatCustomCompleteDate(params.value, storedDateFormat)} - ${formatCustomTime(
                  time, // Pass the extracted time for formatting
                  storedTimeFormat
                )}` // Format for 'Date-Time' type
              : params.value} */}
          </Typography>
        )}
      </>
    );
  };


  // Itinerary functionality

  // Add a new itinerary by cloning the first instance under the given section
  const addNewItinerary = (sectionLabel: string) => {
    // Gather all rows for this section by label
    const sectionRows = ticketsData.filter(
      (r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === sectionLabel
    );
    if (sectionRows.length === 0) return;

    // Determine the source (first) instance label in order of appearance
    const existingInstanceOrder: string[] = [];
    sectionRows.forEach((r: any) => {
      const inst = r.hierarchy[1];
      if (inst && !existingInstanceOrder.includes(inst)) existingInstanceOrder.push(inst);
    });
    const sourceInstanceLabel = existingInstanceOrder[0];
    if (!sourceInstanceLabel) return;

    // Determine a unique new instance label
    let idx = existingInstanceOrder.length;
    let newInstanceLabel = `${sectionRows[0].hierarchy[0]} ${idx}`;
    while (existingInstanceOrder.includes(newInstanceLabel)) {
      idx += 1;
      newInstanceLabel = `${sectionRows[0].hierarchy[0]} ${idx}`;
    }

    // Rows to clone
    const sourceRows = sectionRows.filter((r: any) => r.hierarchy[1] === sourceInstanceLabel);
    const clonedRows = sourceRows.map((row: any, i: number) => ({
      ...row,
      id: uuidv7(),
      hierarchy: [sectionLabel, newInstanceLabel, row.hierarchy[2]],
    }));

    setTicketsData((prev) => [...prev, ...clonedRows]);

    // Update itineraries helper state for UI consumers
    setItineraries((prev) => [
      ...prev,
      { id: uuidv7(), hierarchy: [newInstanceLabel], children: clonedRows },
    ]);

    setDynamicItineraries((prev) => [...prev, newInstanceLabel]);
    showSnackbar('success', 'Itinerary added successfully.');
    console.log('itineraries', ticketsData);
  };
  // Function to handle instance cloning
  // Clone an existing itinerary (instance) identified by its instance label (groupingKey)
  const cloneItinerary = (groupingKey: string) => {
    // Find rows for this instance
    const instanceRows = ticketsData.filter((r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[1] === groupingKey);
    if (instanceRows.length === 0) return;
    const sectionLabel = instanceRows[0].hierarchy[0];
    
    // Find all existing copies to determine the next index
    // Extract base name by removing " - Copy" or " - Copy N" suffix
    const baseName = groupingKey.replace(/\s*-\s*Copy(\s+\d+)?$/, '');
    const escapedBaseName = baseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const copyPattern = new RegExp(`^${escapedBaseName}\\s*-\\s*Copy(\\s+(\\d+))?$`);
    
    // Get all instance labels in the same section
    const allInstanceLabels = new Set(
      ticketsData
        .filter((r: any) => Array.isArray(r.hierarchy) && r.hierarchy.length === 3 && r.hierarchy[0] === sectionLabel)
        .map((r: any) => r.hierarchy[1])
    );
    
    // Find the highest copy index
    let maxIndex = 0;
    allInstanceLabels.forEach((label: string) => {
      const match = label.match(copyPattern);
      if (match) {
        // If it's "BaseName - Copy" (no number), it's index 1
        // If it's "BaseName - Copy 2", it's index 2, etc.
        const index = match[2] ? parseInt(match[2], 10) : 1;
        maxIndex = Math.max(maxIndex, index);
      }
    });
    
    // Determine the new instance label
    const nextIndex = maxIndex + 1;
    const newInstanceLabel = nextIndex === 1 
      ? `${baseName} - Copy` 
      : `${baseName} - Copy ${nextIndex}`;
    
    const clonedRows = instanceRows.map((row: any, i: number) => ({
      ...row,
      id: uuidv7(),
      hierarchy: [sectionLabel, newInstanceLabel, row.hierarchy[2]],
    }));

    setTicketsData((prev) => [...prev, ...clonedRows]);
    setItineraries((prev) => [
      ...prev,
      { id: uuidv7(), hierarchy: [newInstanceLabel], children: clonedRows },
    ]);
  };
  // Function to delete instance
  // Delete an existing itinerary (instance) by its instance label
  const deleteItinerary = (groupingKey: string) => {
    setTicketsData((prev) => prev.filter((row: any) => !(Array.isArray(row.hierarchy) && row.hierarchy.length === 3 && row.hierarchy[1] === groupingKey)));
    setItineraries((prev) => prev.filter((it) => it.hierarchy[0] !== groupingKey));
    setDynamicItineraries((prev) => prev.filter((k) => k !== groupingKey));
    console.log(`Itinerary with key "${groupingKey}" deleted.`);
  };
  
  // Function to handle save callback
  const handleSaveCallback = (updatedItineraries: any[]) => {
    setTicketsData((prevData) =>
      prevData.map((itinerary) => {
        // Check if there’s a matching updated itinerary containing a child with the same ID as `itinerary`
        const updatedItinerary = updatedItineraries.find((updated) =>
          updated.children.some((child: any) => child.id === itinerary.id)
        );
        if (updatedItinerary) {
          // Find the updated child that matches the current itinerary item
          const updatedChild = updatedItinerary.children.find(
            (child: any) => child.id === itinerary.id
          );
          // Replace the itinerary item with the updated child if a match is found
          return updatedChild ? updatedChild : itinerary;
        }

        // If no match is found, return the original itinerary item
        return itinerary;
      })
    );
  };

  useEffect(() => {
    const updatedDynamicItineraries = itineraries.map((itinerary) => itinerary.hierarchy[0]);
    setDynamicItineraries(updatedDynamicItineraries);
  }, [itineraries]);

  // Unified grouping column definition (covers all datasets)
  const groupingColDefUnified: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Task',
    minWidth: 750,
    flex: 0.3,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isTreeWithQuestions={true}
        isCommentSwitch={isCommentSwitch}
        isNotesSwitch={isNotesSwitch}
        // Itinerary support: true only for section-level rows with 3-level children
        isItinerary={isSectionItinerary(params, ticketsData)}
        itineraries={itineraries}
        addNewItinerary={() => addNewItinerary((params as any)?.formattedValue)}
        cloneItinerary={cloneItinerary}
        deleteItinerary={deleteItinerary}
        dynamicItineraries={dynamicItineraries}
        setItineraries={setItineraries}
        handleSaveCallback={handleSaveCallback}
        setCurrentQuestionIndex={setCurrentQuestionIndex}
        setTabValue={setTabValue}
        setDrawerOpen={setOpenMediaDrawer}
        onOpenMediaDrawer={(rowId: string) => {
          setMediaEditRowId(rowId);
          setOpenMediaDrawer(true);
        }}
        TaskDetailsDialog={TaskDetailsDialog}
        fontWeight1={500}
        completedCountsArray={completedTicketsCount}
        isCommentsShow={true}
        lightGallery={lightGallery}
        updateDynamicEl={updateDynamicEl}
      />
    ),
  };

  // Unified list-view columns (covers all datasets)
  // const TreeColumns: GridColDef[] = [
  //   {
  //     field: 'value',
  //     headerName: 'Value',
  //     minWidth: 200,
  //     flex: 0.1,
  //     display: 'flex',
  //     editable: true,
  //     pastedValueParser: (value, params) => {
  //       return validateNumeric(value) ? Number(value) : params.value;
  //     },
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               VALUE
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderEditCell: renderEditCell,
  //     renderCell: renderCell,
  //   },
  //   {
  //     field: 'optionChoice',
  //     headerName: 'Option Choice',
  //     minWidth: 160,
  //     flex: 0.1,
  //     display: 'flex',
  //     editable: true,
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               OPTION CHOICE
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderEditCell: (params) => (
  //       <Select
  //         value={params.value}
  //         onChange={(e) =>
  //           params.api.setEditCellValue({
  //             id: params.id,
  //             field: params.field,
  //             value: e.target.value,
  //           })
  //         }
  //         fullWidth
  //       >
  //         <MenuItem value="-">-</MenuItem>
  //         <MenuItem value="Corrected">Corrected</MenuItem>
  //         <MenuItem value="Acceptable">Acceptable</MenuItem>
  //         <MenuItem value="Not Acceptable">Not Acceptable</MenuItem>
  //       </Select>
  //     ),
  //     renderCell: (params: any) => (
  //       <>
  //         {loading ? (
  //           <Skeleton width={130} />
  //         ) : (
  //           <Typography
  //             variant="body2"
  //             color={
  //               params.value === '-' && params.row.optionChoiceMandatory === false
  //                 ? 'text.secondary'
  //                 : params.value === '-' &&
  //                   params.row.optionChoiceMandatory === true &&
  //                   isMilestoneView === true
  //                 ? 'error.main'
  //                 : 'text.primary'
  //             }
  //             sx={{
  //               fontWeight: params.value === '-' ? (isMilestoneView === true ? 600 : 300) : 500,
  //             }}
  //           >
  //             {params.value === '-' && params.row.optionChoiceMandatory === false
  //               ? 'Select Option'
  //               : params.value === '-' && params.row.optionChoiceMandatory === true
  //               ? 'Select Option *'
  //               : params.value}
  //           </Typography>
  //         )}
  //       </>
  //     ),
  //   },
  //   {
  //     field: 'lastUpdated',
  //     headerName: 'Last Updated',
  //     minWidth: 140,
  //     flex: 0.5,
  //     display: 'flex',
  //     renderCell: (params: any) => (
  //       <>
  //         {loading && isLoading ? (
  //           <Skeleton
  //             animation="wave"
  //             variant="rounded"
  //             width={130}
  //           />
  //         ) : (
  //           <>
  //             {Array.isArray(params.value) && params.value.length > 1 ? (
  //               <AvatarGroup
  //                 max={3}
  //                 sx={{
  //                   '& .MuiAvatarGroup-avatar': {
  //                     height: 25,
  //                     width: 25,
  //                   },
  //                 }}
  //               >
  //                 {params.value.map((user: any, index: number) => (
  //                   <Tooltip
  //                     key={index}
  //                     title={user}
  //                   >
  //                     <Avatar
  //                       sx={{
  //                         width: '25px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                         backgroundColor: index == 0 ? '#fff68f' : '#fbd4f2',
  //                       }}
  //                       {...stringAvatar(user)}
  //                     />
  //                   </Tooltip>
  //                 ))}
  //               </AvatarGroup>
  //             ) : (
  //               Array.isArray(params.value) &&
  //               params.value.map((user: any, index: number) => (
  //                 <Box key={index}>
  //                   <Stack
  //                     direction="row"
  //                     gap={1}
  //                     alignItems="center"
  //                   >
  //                     <Avatar
  //                       sx={{
  //                         width: '25px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                         backgroundColor: user == 'David Taylor' ? '#fff68f' : '#fbd4f2',
  //                       }}
  //                       {...stringAvatar(user)}
  //                     />
  //                     {user}
  //                   </Stack>
  //                 </Box>
  //               ))
  //             )}
  //           </>
  //         )}
  //       </>
  //     ),
  //   },
  //   {
  //     field: 'tags',
  //     headerName: 'Tags',
  //     minWidth: 200,
  //     flex: 0.5,
  //     display: 'flex',
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //             >
  //               TAGS
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params) => {
  //       const tags = params.value;

  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={150}
  //             />
  //           ) : (
  //             <>
  //               {Array.isArray(tags) &&
  //                 tags.slice(0, 2).map((tag: string, index: number) => (
  //                   <Tooltip
  //                     key={index}
  //                     title={tag}
  //                   >
  //                     <Chip
  //                       label={tag}
  //                       sx={{
  //                         marginRight: '4px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                       }}
  //                     />
  //                   </Tooltip>
  //                 ))}
  //               {Array.isArray(tags) && tags.length > 2 && (
  //                 <Tooltip
  //                   title={
  //                     <Stack>
  //                       {tags.slice(2).map((tag, index) => (
  //                         <Typography
  //                           key={index}
  //                           variant="body2"
  //                         >
  //                           {tag}
  //                         </Typography>
  //                       ))}
  //                     </Stack>
  //                   }
  //                 >
  //                   <Chip
  //                     label={`+${tags.length - 2}`}
  //                     sx={{
  //                       marginRight: '4px',
  //                       height: '25px',
  //                       fontSize: '12px',
  //                     }}
  //                   />
  //                 </Tooltip>
  //               )}
  //             </>
  //           )}
  //         </>
  //       );
  //     },
  //   },
  //   // AA-extended fields
  //   // {
  //   //   field: 'partNumber',
  //   //   headerName: 'Part No.',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             PART#
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'serialNumber',
  //   //   headerName: 'Serial No.',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             SERIAL#
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'manufacturer',
  //   //   headerName: 'Manufacturer',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             MANUFACTURER
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'treeStatus',
  //   //   headerName: 'Status',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             STATUS
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  //   // {
  //   //   field: 'domain',
  //   //   headerName: 'Domain',
  //   //   minWidth: 200,
  //   //   flex: 0.1,
  //   //   display: 'flex',
  //   //   editable: true,
  //   //   pastedValueParser: (value, params) => {
  //   //     return validateNumeric(value) ? Number(value) : params.value;
  //   //   },
  //   //   renderHeader: () => {
  //   //     return (
  //   //       <>
  //   //         {loading ? (
  //   //           <Skeleton
  //   //             animation="wave"
  //   //             variant="rounded"
  //   //             width={150}
  //   //           />
  //   //         ) : (
  //   //           <Typography
  //   //             variant="subtitle2"
  //   //             fontWeight={600}
  //   //           >
  //   //             DOMAIN
  //   //           </Typography>
  //   //         )}
  //   //       </>
  //   //     );
  //   //   },
  //   //   renderEditCell: renderEditCell,
  //   //   renderCell: renderCell,
  //   // },
  // ];

  // Unified bulk update grouping column definition (works for all datasets)
  // const groupingColDefBulkUpdate: DataGridPremiumProps['groupingColDef'] = {
  //   headerName: 'Task',
  //   minWidth: 400,
  //   flex: 0.8,
  //   renderCell: (params) => (
  //     <CustomGridTreeDataGroupingCell
  //       {...params}
  //       isEditableTree={true}
  //       fontWeight1={500}
  //       isExpandedAll={isMilestoneView === true}
  //       // Itinerary support (safe no-op for datasets without itineraries)
  //       isItinerary={params.formattedValue === 'Itinerary'}
  //       itineraries={itineraries}
  //       addNewItinerary={addNewItinerary}
  //     />
  //   ),
  // };

  // Unified bulk update columns (covers all datasets)
  const BulkUpdateColumns: GridColDef[] = [
    {
      field: 'value',
      headerName: 'Value',
      minWidth: 220,
      flex: 0.1,
      display: 'flex',
      editable: true,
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
                VALUE
              </Typography>
            )}
          </>
        );
      },

      renderEditCell: renderEditCell,
      renderCell: renderCell,
    },
    {
      field: 'optionChoice',
      headerName: 'Option Choice',
      minWidth: 150,
      flex: 0.1,
      display: 'flex',
      editable: true,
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
                OPTION CHOICE
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) => {
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            });
            formik.setFieldValue(`${params.id}.optionChoice`, e.target.value, true);
          }}
          fullWidth
          autoFocus
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onClose={(e) => e.stopPropagation()}
        >
          <MenuItem value="-">-</MenuItem>
          {(Array.isArray(params?.row?.optionChoiceOptions)
            ? params.row.optionChoiceOptions
            : []
          ).map((opt: any) => (
            <MenuItem key={opt.id || opt.value} value={opt.value || opt.displayText}>
              {opt.displayText || opt.value}
            </MenuItem>
          ))}
        </Select>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : (
            <>
              {!params?.row?.hasOptionChoice ? (
                (Array.isArray(params?.row?.hierarchy) && params.row.hierarchy.length === 3) ? (
                  <Tooltip title="Not configured">
                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Not configured
                    </Typography>
                  </Tooltip>
                ) : null
              ) : (
                <Typography
                  variant="body2"
                  color={
                    params.value === '-' && params.row.optionChoiceMandatory === false
                      ? 'text.secondary'
                      : params.value === '-' &&
                        params.row.optionChoiceMandatory === true &&
                        isMilestoneView === true
                      ? 'error.main'
                      : 'text.primary'
                  }
                  sx={{
                    fontWeight: params.value === '-' ? (isMilestoneView === true ? 600 : 300) : 500,
                  }}
                >
                  {params.value === '-' && params.row.optionChoiceMandatory === false
                    ? 'Select Option'
                    : params.value === '-' && params.row.optionChoiceMandatory === true
                    ? 'Select Option *'
                    : params.value}
                </Typography>
              )}
            </>
          )}
        </>
      ),
    },
    // {
    //   field: 'tags',
    //   headerName: 'Tags',
    //   minWidth: 240,
    //   flex: 0.5,
    //   display: 'flex',
    //   editable: true,
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             TAGS
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    // },
    {
      field: 'comments',
      headerName: 'Notes',
      minWidth: 500,
      flex: 0.1,
      display: 'flex',
      editable: true,
      pastedValueParser: (value, params) => {
        return validateNumeric(value) ? Number(value) : params.value;
      },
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
                NOTES
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
          ) : !params?.row?.hasNotesConfig ? (
            (Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3)) ? (
              <Tooltip title="Not configured">
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  Not configured
                </Typography>
              </Tooltip>
            ) : null
          ) : (
            <>
              <Typography
                variant="body2"
                sx={{
                  maxWidth: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                {params.value && params.value.length > 54 ? (
                  <Tooltip title={params.value}>{params.value}</Tooltip>
                ) : (
                  params.value
                )}
              </Typography>
            </>
          )}
        </>
      ),
      renderEditCell: (params: any) => (
        <TextField
          value={params.value}
          onChange={(e) => {
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            });
            formik.setFieldValue(`${params.id}.comments`, e.target.value, false);
          }}
          fullWidth
          multiline
          minRows={2}
          disabled={
            !params?.row?.hasNotesConfig ||
            !(Array.isArray(params?.row?.hierarchy) && params.row.hierarchy.length === 3)
          }
        />
      ),
    },
    // {
    //   field: 'media',
    //   headerName: 'Media',
    //   minWidth: 140,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: false,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             MEDIA
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => {
    //     const { rowNode, value, row } = params;
    //     if (rowNode.depth === 0) {
    //       return null;
    //     }
    //     const totalFiles =
    //       params.row.imageCount +
    //       params.row.videoCount +
    //       params.row.documentCount +
    //       params.row.audioCount;
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton width={80} />
    //         ) : (
    //           <>
    //             <Stack
    //               direction="row"
    //               alignItems="center"
    //               justifyContent={'flex-start'}
    //               sx={{
    //                 width: '100%',
    //                 cursor: 'pointer',
    //                 color: 'text.primary',
    //                 textDecoration: 'none',
    //                 fontWeight: '500',
    //                 '&:hover': {
    //                   textDecoration: 'underline',
    //                 },
    //               }}
    //               onClick={() => {
    //                 setTabValue(1);
    //                 TaskDetailsDialog.handleOpen();
    //               }}
    //             >
    //               <Typography variant="body2">
    //                 {totalFiles === 1 ? '1 File' : totalFiles > 1 ? `${totalFiles} Files` : '-'}
    //               </Typography>
    //             </Stack>
    //             {/* <Stack
    //               direction="row"
    //               alignItems="center"
    //               gap={1}
    //             >
    //               {params.row.media.slice(0, 1).map((item: any, index: any) => (
    //                 <Stack
    //                   key={index}
    //                   direction="row"
    //                   onClick={() => handleGalleryOpen(index)}
    //                   style={{ cursor: 'pointer' }}
    //                   sx={{
    //                     backgroundColor: (theme) =>
    //                       theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
    //                     borderRadius: '10px',
    //                     width: '45px',
    //                     height: '40px',
    //                     justifyContent: 'center',
    //                     justifyItems: 'center',
    //                   }}
    //                 >
    //                   <img
    //                     src={item}
    //                     style={{
    //                       maxHeight: '40px',
    //                       maxWidth: '45px',
    //                       borderRadius: '5px',
    //                       border: 'solid 1px #c9ccd0',
    //                     }}
    //                     alt="Centered Image"
    //                   />
    //                 </Stack>
    //               ))}

    //               {params.row.media.length > 1 && (
    //                 <Stack
    //                   direction="row"
    //                   onClick={() => handleGalleryOpen(1)}
    //                   style={{ cursor: 'pointer' }}
    //                   alignItems="center"
    //                   sx={{
    //                     // backgroundColor: (theme) =>
    //                     //   theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
    //                     backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.7)), url(${params.row.media[1]})`,
    //                     backgroundSize: 'cover',
    //                     backgroundBlendMode: 'darken',
    //                     backdropFilter: 'blur(20px)',
    //                     padding: '0px',
    //                     borderRadius: '5px',
    //                     border: 'solid 1px #c9ccd0',
    //                     width: '45px',
    //                     height: '40px',
    //                     justifyContent: 'center',
    //                     justifyItems: 'center',
    //                   }}
    //                 >
    //                   <Typography
    //                     variant="body2"
    //                     sx={{ color: 'white' }}
    //                   >
    //                     +{params.row.media.length - 1}
    //                   </Typography>
    //                 </Stack>
    //               )}
    //             </Stack>
    //             <LightGallery
    //               key={params.row.id} // Key ensures component re-renders if necessary
    //               onInit={onInit}
    //               addClass="lightGallery-Wrapper"
    //               dynamic={true}
    //               plugins={[lgZoom, lgThumbnail]}
    //               dynamicEl={params.row.media.map((item: any) => ({ src: item, thumb: item }))}
    //             /> */}
    //           </>
    //         )}
    //       </>
    //     );
    //   },
    // },
  ,
  // AA-extended columns (visible when present in row data)
    // {
    //   field: 'partNumber',
    //   headerName: 'Part No.',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             PART#
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },

    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'serialNumber',
    //   headerName: 'Serial No.',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             SERIAL#
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'manufacturer',
    //   headerName: 'Manufacturer',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             MANUFACTURER
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'treeStatus',
    //   headerName: 'Status',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             STATUS
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
    // {
    //   field: 'domain',
    //   headerName: 'Domain',
    //   minWidth: 200,
    //   flex: 0.1,
    //   display: 'flex',
    //   editable: true,
    //   pastedValueParser: (value, params) => {
    //     return validateNumeric(value) ? Number(value) : params.value;
    //   },
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             DOMAIN
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderEditCell: renderEditCell,
    //   renderCell: renderCell,
    // },
  ];

  useEffect(() => {
    const initialColors = ticketsData.map((row: any, index: number) => ({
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
                      fontWeight: 500,
                    }}
                  >
                    {response?.ticketDisplayId}
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, isCommentSwitch, openMediaDrawer, setOpenMediaDrawer]);

  return (
    <>
      <Stack>
        <Grid
          container
          spacing={2}
        >
          <Grid
            lg={12}
            md={12}
            xl={12}
            sm={12}
          >
            <Card>
              <div style={{ height: 'calc(100vh - 184px)' }}>
                {isMilestoneView && (
                  <StyledDataGrid
                    treeData
                    className="editableDrawerTables"
                    getTreeDataPath={getTreeDataPath}
                    rows={ticketsData}
                    columns={BulkUpdateColumns}
                    groupingColDef={groupingColDefUnified}
                    getRowId={(row: any) => row.id}
                    density={density}
                    onDensityChange={(newDensity) => setDensity(newDensity)}
                    sx={dataGridStylesListView}
                    pagination
                    hideFooter={true}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                      columns: {
                        columnVisibilityModel: {
                          tags: false,
                          lastUpdated: false,
                        },
                      },
                    }}
                    onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                      if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                        event.defaultMuiPrevented = true;
                      }
                    }}
                    isGroupExpandedByDefault={(node: any) => {
                      // Keep section (depth 0) and instance (depth 1) expanded by default
                      if (node?.depth === 0) return true;
                      if (node?.depth === 1) return true;
                      if (typeof node.groupingKey === 'string') {
                        return node.groupingKey.includes('Itinerary');
                      }
                      return false;
                    }}
                    disableVirtualization
                    disableColumnFilter
                    disableColumnSelector
                    // getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                    pageSizeOptions={[25, 50, 100]}
                    checkboxSelection={false}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
                    slots={{
                      toolbar: CustomToolbar,
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                    slotProps={{
                      toolbar: {
                        loadingState: loading,
                        showCustomFilterButton: true,
                        showFilterButton: true,
                        showCreateButton: true,
                        showTrashButton: false,
                        buttonText: 'Create',
                        showCustomMenuAutoComplete: false,
                        showEllipsisButton: false,
                        showEllipsisMenuButton: false,
                        showExportButton: true,
                        // control per-cell editability based on inputConfigs
                        isCellEditable: undefined,
                        // toolbarSwitchView: (
                        //   <Stack
                        //     mx={1}
                        //     direction="row"
                        //     alignItems="center"
                        //     spacing={2}
                        //   >
                        //     <CustomMenuButton
                        //       buttonText="Actions"
                        //       endIcon={faAngleDown}
                        //       buttonColor="primary"
                        //       buttonVariant="outlined"
                        //       menuIconColor="action"
                        //       menuItems={[
                        //         {
                        //           title: 'Expand All',

                        //           onClick: () => {
                        //             console.log(isNotesSwitch);
                        //           },
                        //         },
                        //         {
                        //           title: 'Collapse All',
                        //           onClick: handleClose,
                        //         },
                        //       ]}
                        //     />
                        //   </Stack>
                        // ),
                        menuItems: [
                          {
                            text: 'Change Status',
                            onClick: handleClose,
                          },
                          {
                            text: 'Change Due Date',
                            onClick: handleClose,
                          },
                        ],
                        showCustomMenuButton2: false,
                        customMenuButtonProps2: {
                          endIcon: faChevronDown,
                          buttonColor: 'primary',
                          buttonText: 'Default View',
                          buttonVariant: 'outlined',
                          menuItems: [
                            {
                              title: 'Default View',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(true);
                                setResponsesView(false);
                              },
                            },
                            {
                              title: 'Bulk Update',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(false);
                                setResponsesView(true);
                              },
                            },
                          ],
                        },
                        showCustomIconButtons: true,
                        customIconButtons:
                          [
                                <Stack
                                  alignItems="center"
                                  direction="row"
                                  flexWrap="wrap"
                                  ml={1}
                                  key={0}
                                >
                                  <FormControlLabel
                                    value="start"
                                    sx={{
                                      '&.MuiFormControlLabel-root': {
                                        marginLeft: 0,
                                        '& .MuiTypography-root': {
                                          fontSize: '14px',
                                          fontWeight: 600,
                                        },
                                      },
                                    }}
                                    control={
                                      <Switch
                                        checked={isCommentSwitch}
                                        onClick={() => {
                                          console.log('Switch Previous value:', isNotesSwitch);
                                          setCommentSwitch(!isCommentSwitch);
                                          console.log('Switch (after setState):', !isNotesSwitch);
                                        }}
                                        size="medium"
                                        sx={{
                                          marginX: '4px',
                                          '&.MuiSwitch-root': {
                                            height: '40px !important',
                                            width: '60px !important',
                                          },
                                          '& .MuiSwitch-track': {
                                            borderRadius: '12px',
                                          },
                                          '& .MuiSwitch-thumb': {
                                            marginLeft: '-4px',
                                            marginBottom: '2px',
                                            height: '20px',
                                            width: '20px',
                                          },
                                        }}
                                        color="primary"
                                      />
                                    }
                                    label={isCommentSwitch ? 'Hide Notes' : 'Show Notes'}
                                    labelPlacement="start"
                                  />
                                </Stack>,
                              ],
                        RowSelectionModel: rowSelectionModel,
                        showDensitySelector: false,
                        showColumnsButton: false,
                      },
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                            display: 'none',
                          },
                        },
                      },
                    }}
                    onRowSelectionModelChange={(newRowSelectionModel) => {
                      {
                        newRowSelectionModel.length > 0
                          ? setRowSelectionModel(true)
                          : setRowSelectionModel(false);
                      }
                    }}
                    isCellEditable={(params: any) => {
                      const isLeaf = Array.isArray(params?.row?.hierarchy) && (params.row.hierarchy.length === 2 || params.row.hierarchy.length === 3);
                      if (!isLeaf) return false;
                      if (params.field === 'optionChoice') {
                        return !!params?.row?.hasOptionChoice;
                      }
                      if (params.field === 'value') {
                        return !!params?.row?.hasValueConfig;
                      }
                      if (params.field === 'comments') {
                        return !!params?.row?.hasNotesConfig;
                      }
                      return false;
                    }}
                  />
                )}
                {/* {isResponsesView && (
                  <StyledDataGrid
                    treeData
                    getTreeDataPath={getTreeDataPath}
                    groupingColDef={groupingColDefBulkUpdate}
                    rows={ticketsData}
                    columns={BulkUpdateColumns}
                    density={density}
                    onDensityChange={(newDensity) => setDensity(newDensity)}
                    className="editableDrawerTables multiple-headers"
                    sx={dataGridStylesListView}
                    pagination
                    hideFooter={true}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                      columns: {
                        columnVisibilityModel: {
                          tags: false,
                        },
                      },
                      pinnedColumns: {
                        left: [(groupingColDefBulkUpdate.leafField = 'Task')],
                      },
                    }}
                    disableVirtualization
                    cellSelection
                    pageSizeOptions={[25, 50, 100]}
                    checkboxSelection={false}
                    disableRowSelectionOnClick
                    disableAggregation
                    disableRowGrouping
                    onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                      if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                        event.defaultMuiPrevented = true;
                      }
                    }}
                    slots={{
                      toolbar: CustomToolbar,
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                    slotProps={{
                      panel: {
                        anchorEl: filterButtonEl,
                      },
                      toolbar: {
                        setFilterButtonEl,
                        setFilterActive,
                        showFilterButton: false,
                        loadingState: loading,
                        showCreateButton: false,
                        showTrashButton: false,
                        buttonText: 'Create',
                        showCustomMenuAutoComplete: false,
                        showEllipsisMenuButton: false,
                        showEllipsisButton: false,
                        showCustomIconButtons: false,
                        customIconButtons: [
                          <Stack
                            alignItems="center"
                            direction="row"
                            flexWrap="wrap"
                            spacing={2}
                            ml={1}
                            key={0}
                          >
                            <FormControlLabel
                              value="start"
                              sx={{
                                '&.MuiFormControlLabel-root': {
                                  marginLeft: 0,
                                  '& .MuiTypography-root': {
                                    fontSize: '14px',
                                    fontWeight: 600,
                                  },
                                },
                              }}
                              control={
                                <Switch
                                  size="medium"
                                  sx={{
                                    marginX: '4px',
                                    '&.MuiSwitch-root': {
                                      height: '40px !important',
                                      width: '60px !important',
                                    },
                                    '& .MuiSwitch-track': {
                                      borderRadius: '12px',
                                    },
                                    '& .MuiSwitch-thumb': {
                                      marginLeft: '-4px',
                                      marginBottom: '2px',
                                      height: '20px',
                                      width: '20px',
                                    },
                                  }}
                                  defaultChecked
                                />
                              }
                              label="Autosave"
                              labelPlacement="start"
                            />
                            <Typography variant="caption">5 min ago</Typography>
                          </Stack>,
                        ],
                        menuItems: [
                          {
                            text: 'Change Status',
                            onClick: handleClose,
                          },
                          {
                            text: 'Change Due Date',
                            onClick: handleClose,
                          },
                        ],
                        showCustomMenuButton2: true,
                        customMenuButtonProps2: {
                          endIcon: faChevronDown,
                          buttonColor: 'primary',
                          buttonText: 'Bulk Update',
                          buttonVariant: 'outlined',
                          menuItems: [
                            {
                              title: 'Default View',
                              onClick: () => {
                                handleClose();
                                setMilestoneView(true);
                                setResponsesView(false);
                              },
                            },
                            {
                              title: 'Bulk Update',
                              onClick: () => {
                                handleClose();
                                setResponsesView(true);
                                setMilestoneView(false);
                              },
                            },
                          ],
                        },
                        showExportButton: false,
                        showDensitySelector: false,
                        showColumnsButton: true,
                        RowSelectionModel: rowSelectionModel,
                      },
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                            display: 'none',
                          },
                        },
                      },
                    }}
                    onRowSelectionModelChange={(newRowSelectionModel) => {
                      {
                        newRowSelectionModel.length > 0
                          ? setRowSelectionModel(true)
                          : setRowSelectionModel(false);
                      }
                    }}
                  />
                )} */}
              </div>
            </Card>
          </Grid>
        </Grid>
        <Grid container spacing={0} mt={'16px !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
            {/* <Button
              variant='text'
              color='inherit'
            >
              Cancel
            </Button> */}
            <Button
              type='button'
              variant='contained'
              color='primary'
              disabled={!formik.dirty || loading}
              onClick={async () => {
                try {
                  const req = buildUpdateRequestFromRows(ticketsData);
                  const res = await ticketDetailsApi.updateTicketFormData(ticketId, req);
                  showSnackbar('success', res.message || 'Form data saved');
                  // After successful save, reset baseline so form becomes pristine
                  baselineRef.current = buildFormValuesFromRows(ticketsData);
                  formik.resetForm({ values: baselineRef.current });
                } catch (e) {
                  console.error(e);
                  showSnackbar('error', 'Failed to save form data');
                }
              }}
            >
              Save
            </Button>
          </Stack>
        </Grid>
      </Grid>
      </Stack>
      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
        tabValue={tabValue}
        currentQuestionIndex={currentQuestionIndex}
      />
      <CustomDrawer
        isOpen={openMediaDrawer}
        onClose={handleClose}
        title={'title'}
        subTitle={'subTitle'}
        contentPadding={1}
        drawerWidth={'30vw'}
        actionButton={
          <Stack
            direction="row"
            alignItems="center"
            gap={1}
          >
            <Button
              variant="text"
              color="inherit"
              onClick={() => {
                handleClose();
                handleFilesRemoveAll();
                setUploadFileStatus(false);
              }}
            >
              {uploadFileStatus ? 'Discard' : 'Cancel'}
            </Button>
            <Button
              disabled={!uploadFileStatus}
              variant="contained"
              onClick={() => {
                // Persist uploaded media to the selected row (if any)
                if (mediaEditRowId) {
                  const newMediaItems = files.map((f: any) => f.preview || f.path || f.name).filter(Boolean);
                  setTicketsData((prev) =>
                    prev.map((r: any) => {
                      if (String(r.id) !== String(mediaEditRowId)) return r;
                      const updatedMedia = [...(Array.isArray(r.media) ? r.media : []), ...newMediaItems];
                      return {
                        ...r,
                        media: updatedMedia,
                        imageCount: updatedMedia.length,
                      };
                    })
                  );
                  // Update Formik media as well
                  const existing = formik.values?.[mediaEditRowId]?.media || [];
                  formik.setFieldValue(`${mediaEditRowId}.media`, [...existing, ...newMediaItems], true);
                }
                handleClose();
                handleFilesRemoveAll();
                setUploadFileStatus(false);
                showSnackbar('success', 'Uploaded file(s) have been saved successfully');
              }}
            >
              Save
            </Button>
          </Stack>
        }
        content={
          <Stack p={1}>
            <FileDropzone
              accept={{ 'image/*, document/*': [] }}
              caption="(PDF, Doc, XLS, JPG, or PNG, maximum 2MB)"
              files={files}
              onDrop={handleFilesDrop}
              onRemove={handleFileRemove}
              onRemoveAll={handleFilesRemoveAll}
              onUpload={() => {
                setUploadFileStatus(true);
                showSnackbar('success', 'File(s) uploaded successfully');
              }}
            />
          </Stack>
        }
      />
      <LightGallery
        onInit={onInit}
        addClass="lightGallery-Wrapper"
        dynamic={true}
        plugins={[lgZoom, lgThumbnail]}
        dynamicEl={dynamicEl}
      />
    </>
  );
};

export default Page;