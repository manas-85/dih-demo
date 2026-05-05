'use client';

import React, { FC, useState, useMemo, useCallback, useEffect } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
  Stepper,
  Step,
  StepButton,
  SvgIcon,
  useTheme,
  useMediaQuery,
  Tabs,
  Tab,
  TextField,
  Checkbox,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Divider,
  LinearProgress,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFileLines,
  faCircleCheck,
  faComments,
  faTrash,
  faSparkles,
  faChevronDown,
  faLightbulb,
  faFilter,
  faBrain,
  faWandMagicSparkles,
  faCircleInfo,
} from '@fortawesome/pro-light-svg-icons';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  GridColDef,
  GridDensity,
  GridCellEditStopParams,
  GridRenderEditCellParams,
  GridRowModel,
} from '@mui/x-data-grid-pro';
import { faPlus } from '@fortawesome/pro-regular-svg-icons';
import { FileDropzone, type File } from 'src/components/file-dropzone';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { AddTemplateMenu } from './add-template-menu';

export interface AnalyzeDocumentRequestBody {
  job_id: string;
  requested_columns: string[];
  folder_path?: string;
  callback_url?: string;
}

interface AnalyzerCreationDrawerProps {
  currentStep?: number;
  onNext?: () => void;
  closeDrawer?: () => void;
  onUpdateStepper?: (step: number) => void;
}

export const AnalyzerCreationDrawer: FC<AnalyzerCreationDrawerProps> = ({
  currentStep = 0,
  onNext,
  closeDrawer,
  onUpdateStepper,
}) => {
  const { showSnackbar } = useUI<UiContextType>();
  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const [hover1, setHover1] = useState(false);
  const [hover2, setHover2] = useState(false);
  const [hover3, setHover3] = useState(false);

  // Configuration step state
  const [selectedTab, setSelectedTab] = useState(0); // index of selected template tab
  const [templateTabs, setTemplateTabs] = useState<string[]>([
    'Colocation feasibility analysis',
    'Tower Loading Analysis',
    'Antenna Analysis',
  ]);
  const [addTemplateAnchorEl, setAddTemplateAnchorEl] = useState<HTMLElement | null>(null);

  // Template fields per tab - stored as object with tab index as key
  const [templateFieldsByTab, setTemplateFieldsByTab] = useState<{
    [key: number]: Array<{
      id: number;
      field: string;
      fieldId: string;
      type: string;
      required: boolean;
    }>;
  }>({
    0: [
      // Colocation feasibility analysis
      { id: 1, field: 'Site Name', fieldId: 'site_name', type: 'String', required: true },
      {
        id: 2,
        field: 'Feasibility Status',
        fieldId: 'feasibility_status',
        type: 'String',
        required: true,
      },
      {
        id: 3,
        field: 'Available Capacity (sq ft)',
        fieldId: 'available_capacity_sqft',
        type: 'Number',
        required: false,
      },
      {
        id: 4,
        field: 'Structural Clearance',
        fieldId: 'structural_clearance',
        type: 'String',
        required: false,
      },
      {
        id: 5,
        field: 'Lease Expiration Date',
        fieldId: 'lease_expiration_date',
        type: 'Date',
        required: false,
      },
      {
        id: 6,
        field: 'Zoning Compliance',
        fieldId: 'zoning_compliance',
        type: 'String',
        required: false,
      },
      {
        id: 7,
        field: 'Estimated Monthly Rent ($)',
        fieldId: 'monthly_rent_usd',
        type: 'Number',
        required: false,
      },
    ],
    1: [
      // Tower Loading Analysis
      { id: 1, field: 'Site Name', fieldId: 'site_name', type: 'String', required: true },
      { id: 2, field: 'Structure Type', fieldId: 'structure_type', type: 'String', required: true },
      {
        id: 3,
        field: 'Tower Height (ft)',
        fieldId: 'tower_height_ft',
        type: 'Number',
        required: true,
      },
      {
        id: 4,
        field: 'Current Load (%)',
        fieldId: 'current_load_pct',
        type: 'Number',
        required: false,
      },
      {
        id: 5,
        field: 'Available Capacity (%)',
        fieldId: 'available_capacity_pct',
        type: 'Number',
        required: false,
      },
      {
        id: 6,
        field: 'Last Structural Report Date',
        fieldId: 'last_report_date',
        type: 'Date',
        required: false,
      },
      {
        id: 7,
        field: 'Reinforcement Required',
        fieldId: 'reinforcement_required',
        type: 'String',
        required: false,
      },
    ],
    2: [
      // Antenna Analysis
      { id: 1, field: 'Site Name', fieldId: 'site_name', type: 'String', required: true },
      { id: 2, field: 'Antenna ID', fieldId: 'antenna_id', type: 'String', required: true },
      {
        id: 3,
        field: 'Manufacturer / Model',
        fieldId: 'manufacturer_model',
        type: 'String',
        required: true,
      },
      { id: 4, field: 'Azimuth (°)', fieldId: 'azimuth_degrees', type: 'Number', required: true },
      {
        id: 5,
        field: 'Mounting Height (ft)',
        fieldId: 'mounting_height_ft',
        type: 'Number',
        required: true,
      },
      { id: 6, field: 'Tilt (°)', fieldId: 'tilt_degrees', type: 'Number', required: false },
      {
        id: 7,
        field: 'Rad Center (ft AGL)',
        fieldId: 'rad_center_ft_agl',
        type: 'Number',
        required: false,
      },
    ],
  });

  // Current tab's template fields - computed from selectedTab
  const templateFields = templateFieldsByTab[selectedTab] || [];

  // Initial extraction prompts per tab
  const initialExtractionPrompts: { [key: number]: string } = {
    0: `Extract colocation feasibility information from all provided site documents.
Populate the fields as follows:

- Site Name:
  Extract from title blocks, cover pages, site survey headers, or lease agreement headers.

- Feasibility Status:
  Determine the feasibility outcome from the conclusion or recommendation sections of feasibility assessments.
  Use one of the following values only:
  Approved | Conditional | Rejected | Under Review

- Available Capacity (sq ft):
  Extract remaining or available ground or platform space from site layout plans, equipment plots, or capacity tables.
  Record the value in square feet only if explicitly stated.

- Structural Clearance:
  Extract structural clearance status from structural analysis summaries.
  Use one of the following values only:
  Approved | Conditional – Height Limit | Failed | Failed – Wind Load | Pending Review

- Lease Expiration Date:
  Extract the lease termination or expiration date from the lease agreement.
  Format the date as YYYY-MM-DD.

- Zoning Compliance:
  Extract zoning or land-use compliance status from zoning permits or municipal correspondence.
  Use one of the following values only:
  Compliant | Non-Compliant | Conditional Variance | FAA Review Required | Pending Review

If a value cannot be confidently identified from the documents, return "Not Found".
Do not infer, estimate, or assume values.`, // Colocation feasibility analysis
    1: `Extract tower structural loading information from all provided site documents.
Populate the fields as follows:

- Structure Type:
  Identify the physical tower type from reports or drawings (e.g., monopole, lattice, guyed, rooftop).

- Analysis Report Date:
  Extract the report issue date or revision date from the structural analysis cover page or title block.
  Format as YYYY-MM-DD.

- Maximum Allowable Load (%):
  Extract the maximum allowable utilization percentage explicitly stated in the report.
  Do not calculate or infer.

- Current Utilization (%):
  Extract the current or existing utilization percentage under present loading conditions.
  Use values explicitly labeled as "current," "existing," or "pre-mod."

- Remaining Capacity Status:
  Determine remaining capacity based only on explicit statements in the report:
  Allowed values: Available | Limited | Exhausted.

If a value cannot be confidently identified from the documents, return "Not Found".
Do not estimate, calculate, or infer values.
Use the most recent revision if multiple analyses are present.`, // Tower Loading Analysis
    2: `Extract antenna configuration details from all provided site documents.
Each row should represent a single antenna

Populate the fields as follows:

- Antenna Model:
  Extract the antenna manufacturer and model number exactly as written in drawings or equipment tables.

- Antenna Type:
  Identify the antenna category where explicitly stated.
  Examples include: Panel, Microwave Dish, Omnidirectional, Sector.
  Do not infer type based on appearance.

- Mount Height (ft):
  Extract the mounting elevation measured from ground level, in feet.
  Use values explicitly labeled as mount height, centerline height, or elevation.

- Azimuth (degrees):
  Extract the antenna azimuth in degrees from orientation tables or drawings.
  Use numeric values only (0–360).

- Mount Type:
  Identify the mounting method if specified (e.g., face mount, pipe mount, rooftop frame).
  Extract only if clearly labeled.

If a value cannot be confidently identified from the documents, return "Not Found".
Do not infer or assume values.
If multiple revisions exist, use the latest documented configuration.`, // Antenna Analysis
  };

  // Extraction prompts per tab - stored as object with tab index as key
  const [extractionPromptsByTab, setExtractionPromptsByTab] = useState<{ [key: number]: string }>(
    initialExtractionPrompts
  );

  // Current tab's extraction prompt - computed from selectedTab
  const extractionPrompt = extractionPromptsByTab[selectedTab] || '';
  const [density, setDensity] = useState<GridDensity>('standard');
  const [editedCells, setEditedCells] = useState<Set<string>>(new Set());

  // Upload step state
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [generalExtractionPrompt, setGeneralExtractionPrompt] = useState(
    `Extract key information from all uploaded documents and folders.

Treat each ZIP file as a single entity and analyze all contained files collectively.
Preserve folder hierarchy, filenames, and document context when interpreting data.

Apply the following rules:
- Use the most recent document version when multiple revisions exist
- Prioritize signed reports, stamped drawings, and final engineering documents
- Do not infer or estimate values
- If a value cannot be confidently identified, return "Not Found"

Extract and structure data strictly according to the configured fields.
Ensure consistency across file types including PDFs, drawings, spreadsheets, and reports.`
  );
  const [chatSystemPrompt, setChatSystemPrompt] = useState(
    `Based on the uploaded documentation, can you identify the maximum allowable structural loading, determine the remaining spare capacity after existing equipment, and highlight any factors that may limit colocation feasibility?`
  );
  const [generalPromptTemplate, setGeneralPromptTemplate] = useState(
    'Standard Equipment Extraction'
  );
  const [chatPromptTemplate, setChatPromptTemplate] = useState('Select Template');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(2);
  const [isAnalyzeRequesting, setIsAnalyzeRequesting] = useState(false);

  const getRequestedColumnLabels = useCallback((): string[] => {
    const fields = templateFieldsByTab[selectedTab] ?? [];
    const trimmed = (s: string) => s.trim();
    const requiredNames = fields
      .filter((f) => f.required)
      .map((f) => trimmed(String(f.field)))
      .filter(Boolean);
    const allNames = fields.map((f) => trimmed(String(f.field))).filter(Boolean);
    return requiredNames.length > 0 ? requiredNames : allNames;
  }, [templateFieldsByTab, selectedTab]);

  const getBearerToken = useCallback((): string => {
    const token = useAuthStore.getState().token;
    if (token) return token;

    // Back-compat fallback (older code paths persisted token here)
    if (typeof window !== 'undefined') {
      try {
        const authStore = localStorage.getItem('auth-store');
        const parsed = authStore ? JSON.parse(authStore) : null;
        const lsToken = parsed?.state?.token;
        if (typeof lsToken === 'string' && lsToken.length > 0) return lsToken;
      } catch {
        // ignore
      }
    }

    throw new Error('Missing auth token. Please log in again.');
  }, []);

  const handleAnalyzeDocuments = useCallback(async () => {
    const base = process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL?.replace(/\/$/, '');
    if (!base) {
      showSnackbar('error', 'NEXT_PUBLIC_AUGMENT_CHATBOT_URL is not configured.');
      return;
    }
    const requested_columns = getRequestedColumnLabels();
    if (requested_columns.length === 0) {
      showSnackbar(
        'error',
        'Configure at least one column on the Template Configuration step before analyzing.'
      );
      return;
    }
    const job_id = `job_${crypto.randomUUID()}`;
    const body: AnalyzeDocumentRequestBody = {
      job_id,
      requested_columns,
    };
    const folder_path = process.env.NEXT_PUBLIC_ANALYZER_DOCUMENT_FOLDER_PATH?.trim();
    const callback_url = process.env.NEXT_PUBLIC_ANALYZE_DOCUMENT_CALLBACK_URL?.trim();
    if (folder_path) body.folder_path = folder_path;
    if (callback_url) body.callback_url = callback_url;
    const url = `${base}/analyze-document`;
    setIsAnalyzeRequesting(true);
    try {
      const token = getBearerToken();
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const detail = await res.text();
        throw new Error(detail || `${res.status} ${res.statusText}`);
      }
      showSnackbar('success', 'Document analysis job started.');
      setIsProcessing(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Failed to start document analysis.';
      showSnackbar('error', message);
    } finally {
      setIsAnalyzeRequesting(false);
    }
  }, [getBearerToken, getRequestedColumnLabels, showSnackbar]);

  useEffect(() => {
    if (!isProcessing) return;
    const timer = setInterval(() => {
      setProcessingProgress((prev) => {
        const next = prev + Math.random() * 8;
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, 800);
    return () => clearInterval(timer);
  }, [isProcessing]);

  // Handle row updates
  const processRowUpdate = useCallback(
    (newRow: GridRowModel) => {
      setTemplateFieldsByTab((prevFieldsByTab) => {
        const currentFields = prevFieldsByTab[selectedTab] || [];
        const rid = newRow.id;
        return {
          ...prevFieldsByTab,
          [selectedTab]: currentFields.map((field) =>
            field.id === rid || String(field.id) === String(rid) ? { ...field, ...newRow } : field
          ),
        };
      });
      return newRow;
    },
    [selectedTab]
  );

  // Define columns separately
  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: 'field',
        headerName: 'FIELD NAME',
        minWidth: 150,
        flex: 1,
        editable: true,
        renderCell: (params: any) => (
          <Typography
            variant="body2"
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              height: '100%',
            }}
          >
            {params.value}
          </Typography>
        ),
      },
      {
        field: 'fieldId',
        headerName: 'FIELD KEY',
        minWidth: 120,
        flex: 1,
        editable: true,
        renderCell: (params: any) => (
          <Typography
            variant="body2"
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              height: '100%',
            }}
          >
            {params.value}
          </Typography>
        ),
      },
      {
        field: 'type',
        headerName: 'DATA TYPE',
        minWidth: 120,
        flex: 1,
        editable: true,
        type: 'singleSelect',
        valueOptions: ['String', 'Number', 'Date', 'Boolean'],
        renderCell: (params: any) => (
          <Typography
            variant="body2"
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              height: '100%',
            }}
          >
            {params.value}
          </Typography>
        ),
        renderEditCell: (params: GridRenderEditCellParams) => (
          <FormControl
            size="small"
            fullWidth
            sx={{ height: '100%' }}
          >
            <Select
              value={params.value || 'String'}
              onChange={(e) => {
                params.api.setEditCellValue({
                  id: params.id,
                  field: 'type',
                  value: e.target.value,
                });
              }}
              IconComponent={() => (
                <FontAwesomeIcon
                  icon={faChevronDown}
                  style={{ fontSize: '14px', marginRight: '8px' }}
                />
              )}
              sx={{
                height: '100%',
                '& .MuiSelect-icon': {
                  right: '8px',
                },
              }}
            >
              <MenuItem value="String">String</MenuItem>
              <MenuItem value="Number">Number</MenuItem>
              <MenuItem value="Date">Date</MenuItem>
              <MenuItem value="Boolean">Boolean</MenuItem>
            </Select>
          </FormControl>
        ),
      },
      {
        field: 'required',
        headerName: 'REQUIRED',
        minWidth: 100,
        flex: 0.5,
        editable: false,
        renderCell: (params: any) => (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              width: '100%',
            }}
          >
            <Checkbox
              checked={params.value || false}
              onChange={(e) => {
                const cellKey = `${params.row.id}-required`;
                setEditedCells((prev) => new Set(prev).add(cellKey));
                setTemplateFieldsByTab((prevFieldsByTab) => {
                  const currentFields = prevFieldsByTab[selectedTab] || [];
                  return {
                    ...prevFieldsByTab,
                    [selectedTab]: currentFields.map((field) =>
                      field.id === params.row.id ? { ...field, required: e.target.checked } : field
                    ),
                  };
                });
              }}
              onClick={(e) => {
                e.stopPropagation();
              }}
            />
          </Box>
        ),
      },
      {
        field: 'actions',
        headerName: '',
        width: 50,
        sortable: false,
        editable: false,
        renderCell: (params: any) => (
          <Box
            className="actions-cell"
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              width: '100%',
              opacity: 0,
              transition: 'opacity 0.2s',
            }}
          >
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                setTemplateFieldsByTab((prevFieldsByTab) => {
                  const currentFields = prevFieldsByTab[selectedTab] || [];
                  return {
                    ...prevFieldsByTab,
                    [selectedTab]: currentFields.filter((field) => field.id !== params.row.id),
                  };
                });
              }}
            >
              <FontAwesomeIcon icon={faTrash} />
            </IconButton>
          </Box>
        ),
      },
    ],
    [selectedTab]
  );

  if (isProcessing) {
    return (
      <Box
        sx={{
          width: '100%',
          height: 'calc(100vh - 120px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 3,
          p: 4,
        }}
      >
        <Box textAlign="center">
          <Typography
            variant="h5"
            fontWeight={700}
            mb={1}
          >
            Augment Intelligence in Progress
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
          >
            Processing 50 locations using advanced AI models
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            mt={2}
          >
            Analyzing RRU, BBU, and power equipment...
          </Typography>
        </Box>

        <Box sx={{ width: '60%', maxWidth: 720 }}>
          <LinearProgress
            variant="determinate"
            value={processingProgress}
            sx={{ height: 8, borderRadius: 4, backgroundColor: 'neutral.200' }}
            color="secondary"
          />
          <Stack
            direction="row"
            spacing={1}
            mt={1}
            alignItems="baseline"
            justifyContent="center"
          >
            <Typography
              variant="body1"
              fontWeight={700}
            >
              {processingProgress.toFixed(0)}%
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              {processingProgress >= 100 ? 'Completed' : '— approximately 19 minutes remaining'}
            </Typography>
          </Stack>
        </Box>

        <Typography
          variant="body1"
          color="text.secondary"
        >
          Sit back and relax while our AI does the heavy lifting.
        </Typography>

        <Box
          textAlign="left"
          sx={{ width: '60%', maxWidth: 720 }}
        >
          <Typography
            variant="subtitle1"
            fontWeight={600}
            mb={1}
          >
            Did you know?
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
          >
            Augment processes technical drawings 10× faster than manual review, with up to 99%
            accuracy in data extraction and classification.
          </Typography>
        </Box>

        <Button
          variant="contained"
          sx={{ mt: 1, px: 4 }}
          onClick={() => {
            setIsProcessing(false);
            if (closeDrawer) {
              closeDrawer();
            }
          }}
        >
          Go to list page
        </Button>
      </Box>
    );
  }

  return (
    <>
      {currentStep === 0 && (
        <Box
          sx={{
            width: '100%',
            height: 'calc(100vh - 200px)',
            marginBottom: '8px !important',
          }}
        >
          <Stack
            my={laptopSmallSize ? 8 : 12}
            alignItems="center"
            sx={{ width: '100%' }}
          >
            <Box sx={{ margin: 'auto', maxWidth: '1200px', width: '100%', px: 2 }}>
              <Stack
                display="flex"
                justifyContent="center"
                alignItems="center"
                gap={3}
              >
                <Stack
                  alignItems="center"
                  gap={2}
                  sx={{ textAlign: 'center', mb: 4 }}
                >
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 700,
                      fontSize: '32px',
                    }}
                  >
                    Document Intelligence
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      color: 'text.primary',
                      fontSize: { xs: '0.875rem', md: '1rem' },
                    }}
                  >
                    Upload your documentation packages. Each ZIP file is automatically processed as
                    a unique entity.
                  </Typography>
                </Stack>

                <Stack
                  display="flex"
                  justifyContent="center"
                  gap={7}
                  direction="row"
                  alignItems="center"
                  sx={{ minWidth: '70%', flexWrap: { xs: 'wrap', md: 'nowrap' } }}
                >
                  {/* Multi-Document Processing Card */}
                  <Box
                    sx={{ height: '360px', width: '300px', position: 'relative' }}
                    onMouseEnter={() => setHover1(true)}
                    onMouseLeave={() => setHover1(false)}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        border: hover1 ? '2px solid #6366F1' : 'none',
                        borderRadius: '20px',
                        pointerEvents: 'none',
                      }}
                    />
                    <Card sx={{ height: '100%', width: '100%' }}>
                      <CardContent
                        sx={{
                          padding: '24px',
                          paddingBottom: '24px !important',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          height: '100%',
                        }}
                      >
                        <Stack gap={3}>
                          <Stack
                            sx={{
                              height: '80px',
                              width: '80px',
                              backgroundColor: '#15B79E',
                              borderRadius: '20px',
                            }}
                          >
                            <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                              <FontAwesomeIcon icon={faFileLines} />
                            </SvgIcon>
                          </Stack>
                          <Stack gap={1}>
                            <Typography variant="h6">Multi-Document Processing</Typography>
                            <Typography variant="body2">
                              Upload archives while preserving folder hierarchy for accurate context
                              and analysis.
                            </Typography>
                          </Stack>
                        </Stack>
                        {hover1 && (
                          <Button
                            variant="contained"
                            sx={{
                              transition: 'opacity 0.3s',
                              opacity: hover1 ? 1 : 0,
                              alignSelf: 'flex-start',
                              mt: 2,
                            }}
                            onClick={() => {
                              if (onNext) {
                                onNext();
                              }
                            }}
                          >
                            Continue
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Box>

                  {/* Latest Revision Detection Card */}
                  <Box
                    sx={{
                      height: '360px',
                      width: '300px',
                      position: 'relative',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => setHover2(true)}
                    onMouseLeave={() => setHover2(false)}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        border: hover2 ? '2px solid #6366F1' : 'none',
                        borderRadius: '20px',
                        pointerEvents: 'none',
                      }}
                    />
                    <Card sx={{ height: '100%', width: '100%' }}>
                      <CardContent
                        sx={{
                          padding: '24px',
                          paddingBottom: '24px !important',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          height: '100%',
                        }}
                      >
                        <Stack gap={3}>
                          <Stack
                            sx={{
                              height: '80px',
                              width: '80px',
                              backgroundColor: '#6366F1',
                              borderRadius: '20px',
                            }}
                          >
                            <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                              <FontAwesomeIcon icon={faCircleCheck} />
                            </SvgIcon>
                          </Stack>
                          <Stack gap={1}>
                            <Typography variant="h6">Latest Revision Detection</Typography>
                            <Typography variant="body2">
                              Intelligently identify and prioritize the latest approved drawings and
                              documents using filenames, dates, and folder structure.
                            </Typography>
                          </Stack>
                        </Stack>
                        {hover2 && (
                          <Button
                            variant="contained"
                            sx={{
                              transition: 'opacity 0.3s',
                              opacity: hover2 ? 1 : 0,
                              alignSelf: 'flex-start',
                              mt: 2,
                            }}
                            onClick={() => {
                              if (onNext) {
                                onNext();
                              }
                            }}
                          >
                            Continue
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Box>

                  {/* Intelligent Q&A Card */}
                  <Box
                    sx={{
                      height: '360px',
                      width: '300px',
                      position: 'relative',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => setHover3(true)}
                    onMouseLeave={() => setHover3(false)}
                  >
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        border: hover3 ? '2px solid #6366F1' : 'none',
                        borderRadius: '20px',
                        pointerEvents: 'none',
                      }}
                    />
                    <Card sx={{ height: '100%', width: '100%' }}>
                      <CardContent
                        sx={{
                          padding: '24px',
                          paddingBottom: '24px !important',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          height: '100%',
                        }}
                      >
                        <Stack gap={3}>
                          <Stack
                            sx={{
                              height: '80px',
                              width: '80px',
                              backgroundColor: '#6366F1',
                              borderRadius: '20px',
                            }}
                          >
                            <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                              <FontAwesomeIcon icon={faComments} />
                            </SvgIcon>
                          </Stack>
                          <Stack gap={1}>
                            <Typography variant="h6">Intelligent Q&A</Typography>
                            <Typography variant="body2">
                              Ask natural-language questions and receive precise answers from all
                              uploaded documents.
                            </Typography>
                          </Stack>
                        </Stack>
                        {hover3 && (
                          <Button
                            variant="contained"
                            sx={{
                              transition: 'opacity 0.3s',
                              opacity: hover3 ? 1 : 0,
                              alignSelf: 'flex-start',
                              mt: 2,
                            }}
                            onClick={() => {
                              if (onNext) {
                                onNext();
                              }
                            }}
                          >
                            Continue
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </Box>
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </Box>
      )}

      {currentStep === 1 && (
        <Box
          sx={{
            width: '100%',
            height: 'calc(100vh - 90px)',
            marginBottom: '8px !important',
            display: 'flex',
            flexDirection: 'row',
            gap: 2,
            py: 2,
          }}
        >
          {/* Left Panel - Template Field Configuration */}
          <Box
            width="60%"
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
            }}
          >
            {/* Tabs */}
            <Tabs
              value={selectedTab}
              onChange={(_, newValue) => {
                // Ignore the special "add-template" tab in the controlled value
                if (newValue === 'add-template') return;
                setSelectedTab(newValue);
              }}
              sx={{
                px: 1.5,
                borderBottom: 1,
                borderColor: 'divider',
                minHeight: '48px',
                '& .MuiTab-root': {
                  minHeight: '48px',
                  textTransform: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                },
                '& .Mui-selected': {
                  color: theme.palette.primary.main,
                },
              }}
            >
              {templateTabs.map((label, index) => (
                <Tab
                  key={label}
                  value={index}
                  label={label}
                />
              ))}
              <Tab
                value="add-template"
                label="Add Template"
                onClick={(event) => {
                  setAddTemplateAnchorEl(event.currentTarget);
                }}
              />
            </Tabs>

            {/* Add Template dropdown component */}
            <AddTemplateMenu
              anchorEl={addTemplateAnchorEl}
              onClose={() => setAddTemplateAnchorEl(null)}
              onAdd={(name) => {
                setTemplateTabs((prev) => {
                  const next = [...prev, name];
                  setSelectedTab(next.length - 1);
                  return next;
                });
              }}
            />

            {/* DataGrid */}
            <Box
              sx={{
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: 'auto',
              }}
            >
              <StyledDataGrid
                autoHeight={templateFields.length === 0}
                rows={templateFields}
                columns={columns}
                density={density}
                onDensityChange={setDensity}
                sx={{
                  ...dataGridStylesListView,
                  '& .MuiDataGrid-cell': {
                    display: 'flex',
                    alignItems: 'center',
                  },
                  '& .MuiDataGrid-row:hover .MuiDataGrid-cell[data-field="actions"] .actions-cell':
                    {
                      opacity: 1,
                    },
                  // Style for edited cells - applies to entire cell including padding
                  // Note: Row hover will override this, allowing hover colors to show
                  '& .MuiDataGrid-cell--edited': {
                    backgroundColor: '#e8f5e9',
                  },
                }}
                hideFooter
                disableRowSelectionOnClick
                disableColumnMenu
                disableColumnFilter
                disableColumnSelector
                processRowUpdate={processRowUpdate}
                onCellEditStop={(params: GridCellEditStopParams) => {
                  // Do not call defaultMuiPrevented on cellFocusOut — that blocks committing
                  // edits when the user clicks elsewhere (e.g. Analyze Documents), so state
                  // would keep stale column names for requested_columns.
                  const cellKey = `${params.id}-${params.field}`;
                  setEditedCells((prev) => new Set(prev).add(cellKey));
                }}
                getCellClassName={(params: any) => {
                  // Check if cell has been edited
                  const cellKey = `${params.id}-${params.field}`;
                  return editedCells.has(cellKey) ? 'MuiDataGrid-cell--edited' : '';
                }}
              />
            </Box>

            {/* Add Field Button */}
            <Box>
              <Button
                variant="text"
                sx={{
                  px: 2.5,
                  fontWeight: 400,
                  fontSize: '16px',
                }}
                startIcon={<FontAwesomeIcon icon={faPlus} />}
                onClick={() => {
                  const currentFields = templateFieldsByTab[selectedTab] || [];
                  const newField = {
                    id: currentFields.length + 1,
                    field: 'New Field',
                    fieldId: 'newField',
                    type: 'String',
                    required: false,
                  };
                  setTemplateFieldsByTab((prevFieldsByTab) => ({
                    ...prevFieldsByTab,
                    [selectedTab]: [...currentFields, newField],
                  }));
                }}
              >
                Add Field
              </Button>
            </Box>
          </Box>

          {/* Right Panel - Template Extraction Prompt */}
          <Box
            sx={{
              width: '40%',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ p: 2 }}>
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
                mb={1}
              >
                <FontAwesomeIcon
                  icon={faSparkles}
                  color={theme.palette.primary.main}
                />
                <Typography
                  variant="h6"
                  fontWeight={600}
                >
                  Template Extraction Prompt
                </Typography>
              </Stack>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Guide the AI to extract and structure key data consistently across location
                documents.
              </Typography>
            </Box>

            <Box sx={{ flex: 1, px: 2, overflow: 'hidden' }}>
              <TextField
                multiline
                fullWidth
                value={extractionPrompt}
                onChange={(e) => {
                  setExtractionPromptsByTab((prevPrompts) => ({
                    ...prevPrompts,
                    [selectedTab]: e.target.value,
                  }));
                }}
                placeholder="Enter extraction prompt..."
                sx={{
                  height: '100%',
                  backgroundColor: 'common.white',
                  '& .MuiInputBase-root': {
                    height: '100%',
                    alignItems: 'flex-start',
                    backgroundColor: 'common.white',
                  },
                  '& .MuiInputBase-input': {
                    height: '100% !important',
                    overflow: 'auto !important',
                  },
                }}
                InputProps={{
                  sx: {
                    height: '100%',
                    '& textarea': {
                      height: '100% !important',
                      overflow: 'auto !important',
                    },
                  },
                }}
              />
            </Box>
          </Box>
        </Box>
      )}

      {currentStep === 2 && (
        <Box
          sx={{
            width: '100%',
            height: 'calc(100vh - 98px)',
            marginBottom: '0px !important',
            display: 'flex',
            flexDirection: 'row',
            gap: 2,
          }}
        >
          {/* Left Panel - Upload Documents */}
          <Box
            sx={{
              p: 2,
              width: '55%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              gap: 2,
            }}
          >
            <Stack
              direction="column"
              justifyContent="center"
              sx={{ width: '75%', height: '100%' }}
              gap={3}
            >
              <Box
                sx={{
                  alignItems: 'center',
                  justifyContent: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                <Typography
                  variant="h4"
                  fontWeight={700}
                  mb={1}
                >
                  Upload Documents
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ width: '70%', textAlign: 'center', fontSize: '18px' }}
                >
                  Upload your locations documentation packages. Each ZIP file is automatically
                  processed as a unique location.
                </Typography>
              </Box>

              <FileDropzone
                accept={{
                  'image/*': ['.svg', '.jpg', '.jpeg', '.png'],
                  'application/pdf': ['.pdf'],
                  'application/zip': ['.zip'],
                  'application/msword': ['.doc', '.docx'],
                }}
                files={uploadedFiles}
                onDrop={(acceptedFiles) => {
                  setUploadedFiles((prev) => [...prev, ...acceptedFiles]);
                }}
                onRemove={(file) => {
                  setUploadedFiles((prev) => prev.filter((f) => f.path !== file.path));
                }}
                onRemoveAll={() => {
                  setUploadedFiles([]);
                }}
                onUpload={() => {
                  // Handle upload logic here
                  console.log('Uploading files:', uploadedFiles);
                }}
                caption="( PDF, Docs, JPG or PNG, maximum 900x400)"
                uploaderText="Click to upload or drag and drop "
                width="100%"
                maxFiles={50}
                showProcessingRules={true}
                showProgressBar={true}
                showUploadButton={false}
                showRemoveAllButton={false}
              />
            </Stack>

            {/* Action Buttons */}
            <Stack
              direction="row"
              spacing={2}
              justifyContent="flex-end"
              sx={{ mt: 'auto', pt: 2 }}
            >
              <Button
                variant="outlined"
                onClick={closeDrawer}
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={() => {
                  void handleAnalyzeDocuments();
                }}
                disabled={isAnalyzeRequesting}
              >
                {isAnalyzeRequesting ? 'Starting…' : 'Analyze Documents'}
              </Button>
            </Stack>
          </Box>

          {/* Right Panel - AI Prompts */}
          <Box
            sx={{
              p: 2,
              width: '45%',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              gap: 3,
              overflow: 'auto',
              backgroundColor: 'neutral.100',
            }}
          >
            {/* General Extraction Prompt */}
            <Stack
              direction="column"
              gap={2}
            >
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
              >
                <FontAwesomeIcon
                  icon={faWandMagicSparkles}
                  style={{ fontSize: '16px', color: theme.palette.text.secondary }}
                />
                <Typography
                  variant="body1"
                  fontWeight={600}
                >
                  AI Prompts
                </Typography>
              </Stack>
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  width="100%"
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    width="100%"
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        backgroundColor: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faBrain}
                        style={{ fontSize: '16px', color: theme.palette.text.secondary }}
                      />
                    </Box>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      width="100%"
                    >
                      <Typography
                        variant="subtitle1"
                        fontWeight={600}
                      >
                        General Extraction Prompt
                      </Typography>
                      <FormControl
                        size="small"
                        sx={{ minWidth: 200 }}
                      >
                        <Select
                          value={generalPromptTemplate}
                          onChange={(e) => setGeneralPromptTemplate(e.target.value)}
                          variant="standard"
                          disableUnderline
                          renderValue={(value) => (
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={1}
                            >
                              <FontAwesomeIcon
                                icon={faFilter}
                                style={{ fontSize: '14px', color: theme.palette.text.secondary }}
                              />
                              <Typography
                                variant="body2"
                                sx={{ fontSize: '14px' }}
                              >
                                {value}
                              </Typography>
                            </Stack>
                          )}
                          sx={{
                            border: 'none',
                            '& .MuiSelect-icon': {
                              right: '0px',
                              top: '0%',
                            },
                            '& .MuiSelect-select': {
                              display: 'flex',
                              alignItems: 'center',
                              paddingLeft: '12px',
                              border: 'none',
                              '&:focus': {
                                backgroundColor: 'transparent',
                              },
                            },
                            '&:before': {
                              display: 'none',
                            },
                            '&:after': {
                              display: 'none',
                            },
                            '&:hover:not(.Mui-disabled):before': {
                              display: 'none',
                            },
                          }}
                        >
                          <MenuItem value="Standard Equipment Extraction">
                            Standard Equipment Extraction
                          </MenuItem>
                          <MenuItem value="Custom Template">Custom Template</MenuItem>
                        </Select>
                      </FormControl>
                    </Stack>
                  </Stack>
                </Stack>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  mb={1}
                  ml={4}
                  mr={2}
                  sx={{ fontSize: '14px' }}
                >
                  Extract key information from all uploaded documents, ensuring consistent,
                  structured data capture across every file type.
                </Typography>
                <TextField
                  multiline
                  fullWidth
                  rows={6}
                  value={generalExtractionPrompt}
                  onChange={(e) => setGeneralExtractionPrompt(e.target.value)}
                  placeholder="Enter general extraction prompt..."
                  sx={{
                    backgroundColor: 'common.white',
                    '& .MuiInputBase-root': {
                      fontSize: '14px',
                      paddingTop: 0,
                      backgroundColor: 'common.white',
                      '& .MuiInputBase-input': {
                        fontSize: '14px',
                        paddingTop: 1,
                      },
                    },
                  }}
                />
              </Box>

              {/* Chat System Prompt */}
              <Box>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  width="100%"
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    width="100%"
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        backgroundColor: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <FontAwesomeIcon
                        icon={faComments}
                        style={{ fontSize: '16px', color: theme.palette.text.secondary }}
                      />
                    </Box>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      width="100%"
                    >
                      <Typography
                        variant="subtitle1"
                        fontWeight={600}
                      >
                        Chat System Prompt
                      </Typography>
                      <FormControl
                        size="small"
                        sx={{ minWidth: 100 }}
                      >
                        <Select
                          value={chatPromptTemplate}
                          onChange={(e) => setChatPromptTemplate(e.target.value)}
                          variant="standard"
                          disableUnderline
                          renderValue={(value) => (
                            <Stack
                              direction="row"
                              alignItems="center"
                              gap={1}
                            >
                              <FontAwesomeIcon
                                icon={faFilter}
                                style={{ fontSize: '14px', color: theme.palette.text.secondary }}
                              />
                              <Typography
                                variant="body2"
                                sx={{ fontSize: '14px' }}
                              >
                                {value}
                              </Typography>
                            </Stack>
                          )}
                          sx={{
                            border: 'none',
                            '& .MuiSelect-icon': {
                              right: '0px',
                              top: '0%',
                            },
                            '& .MuiSelect-select': {
                              display: 'flex',
                              alignItems: 'center',
                              paddingLeft: '12px',
                              border: 'none',
                              '&:focus': {
                                backgroundColor: 'transparent',
                              },
                            },
                            '&:before': {
                              display: 'none',
                            },
                            '&:after': {
                              display: 'none',
                            },
                            '&:hover:not(.Mui-disabled):before': {
                              display: 'none',
                            },
                          }}
                        >
                          <MenuItem value="Select Template">Select Template</MenuItem>
                          <MenuItem value="Custom Template">Custom Template</MenuItem>
                        </Select>
                      </FormControl>
                    </Stack>
                  </Stack>
                </Stack>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  mb={1}
                  ml={4}
                  mr={2}
                  sx={{ fontSize: '14px' }}
                >
                  Defines the AI Agent's persona, enabling it to answer user questions intelligently
                  and contextually based on the analyzed documents, providing accurate, helpful, and
                  actionable insights.
                </Typography>
                <TextField
                  multiline
                  fullWidth
                  rows={5}
                  value={chatSystemPrompt}
                  onChange={(e) => setChatSystemPrompt(e.target.value)}
                  placeholder="Enter chat system prompt..."
                  sx={{
                    backgroundColor: 'common.white',
                    '& .MuiInputBase-root': {
                      fontSize: '14px',
                      paddingTop: 0,
                      backgroundColor: 'common.white',
                      '& .MuiInputBase-input': {
                        fontSize: '14px',
                        paddingTop: 1,
                        backgroundColor: 'common.white',
                      },
                    },
                  }}
                />
              </Box>
            </Stack>

            {/* Prompt Writing Tips */}
            <Box
              sx={{
                mt: 'auto',
                backgroundColor: '#e8f5e9',
                borderRadius: 1,
                p: 2,
                border: '1px solid',
                borderColor: 'success.light',
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
                mb={1}
              >
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    backgroundColor: theme.palette.success.main,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FontAwesomeIcon
                    icon={faCircleInfo}
                    style={{ fontSize: '12px', color: 'white' }}
                  />
                </Box>
                <Typography
                  variant="subtitle2"
                  fontWeight={600}
                  color="success.dark"
                >
                  Prompt Writing Tips
                </Typography>
              </Stack>
              <Stack spacing={1}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '14px' }}
                >
                  • Clearly define the specific data fields you want to extract
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '14px' }}
                >
                  • Include instructions for handling missing or incomplete data
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '14px' }}
                >
                  • Specify how to manage conflicting information across documents
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '14px' }}
                >
                  • Reference relevant industry standards or formats for accuracy
                </Typography>
              </Stack>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};
