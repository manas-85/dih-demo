'use client';

import React from 'react';
import {
  Box,
  Typography,
  Stack,
  Button,
  IconButton,
  TextField,
  Tooltip,
  SvgIcon,
  Collapse,
  CircularProgress,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/pro-regular-svg-icons';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-light-svg-icons';

interface EditMappingsModalProps {
  open: boolean;
  onClose: () => void;
  isLoadingMappings: boolean;
  isSavingMappings: boolean;
  editMappingsStructure: any;
  editMappingsText: string;
  setEditMappingsText: (text: string) => void;
  updateMappingsStructure: (structure: any) => void;
  setEditMappingsStructure: (structure: any) => void;
  columnMappings: any;
  setColumnMappings: (mappings: any) => void;
  columnMappingsExpanded: boolean;
  setColumnMappingsExpanded: (expanded: boolean) => void;
  jsonEditorExpanded: boolean;
  setJsonEditorExpanded: (expanded: boolean) => void;
  swapKpiUp: (idx: number) => void;
  swapKpiDown: (idx: number) => void;
  swapChartUp: (idx: number) => void;
  swapChartDown: (idx: number) => void;
  onSave: () => void;
  onViewJson: () => void;
  theme: any;
}

const EditMappingsModal: React.FC<EditMappingsModalProps> = ({
  open,
  onClose,
  isLoadingMappings,
  isSavingMappings,
  editMappingsStructure,
  editMappingsText,
  setEditMappingsText,
  updateMappingsStructure,
  setEditMappingsStructure,
  columnMappings,
  setColumnMappings,
  columnMappingsExpanded,
  setColumnMappingsExpanded,
  jsonEditorExpanded,
  setJsonEditorExpanded,
  swapKpiUp,
  swapKpiDown,
  swapChartUp,
  swapChartDown,
  onSave,
  onViewJson,
  theme,
}) => {
  if (!open) return null;

  return (
    <Box
      onClick={() => {
        if (!isSavingMappings) {
          onClose();
        }
      }}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1300,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        onClick={e => e.stopPropagation()}
        sx={{
          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
          borderRadius: '8px',
          boxShadow: theme.shadows[24],
          width: '95%',
          maxWidth: '1200px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Typography
            variant='h6'
            sx={{
              fontSize: '18px',
              fontWeight: 600,
              color: 'text.primary',
            }}
          >
            Edit Dashboard Mappings
          </Typography>
          <Stack direction='row' gap={1}>
            <Button
              variant='outlined'
              size='small'
              onClick={onViewJson}
              disabled={isSavingMappings}
              sx={{
                textTransform: 'none',
                fontSize: '12px',
                padding: '4px 12px',
              }}
            >
              View JSON
            </Button>
            <IconButton
              onClick={() => {
                if (!isSavingMappings) {
                  onClose();
                }
              }}
              disabled={isSavingMappings}
              size='small'
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
                '&:disabled': {
                  opacity: 0.5,
                },
              }}
            >
              <SvgIcon sx={{ fontSize: '20px' }}>
                <FontAwesomeIcon icon={faXmark} />
              </SvgIcon>
            </IconButton>
          </Stack>
        </Box>

        {/* Body */}
        <Box
          sx={{
            padding: '20px 24px',
            overflowY: 'auto',
            overflowX: 'hidden',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {isLoadingMappings ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Typography
                variant='body2'
                sx={{
                  fontSize: '13px',
                  color: 'text.secondary',
                  marginBottom: '8px',
                  flexShrink: 0,
                }}
              >
                Edit query mappings for KPIs and charts. Each element maps to a query and dataframe.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* KPIs Section */}
                {editMappingsStructure.kpis && editMappingsStructure.kpis.length > 0 && (
                  <Box sx={{ flexShrink: 0 }}>
                    <Typography variant='subtitle2' sx={{ fontSize: '14px', fontWeight: 600, mb: 1 }}>
                      KPIs
                    </Typography>
                    <Box sx={{ overflowX: 'auto', position: 'relative' }}>
                      <Box
                        component='table'
                        sx={{
                          width: '100%',
                          minWidth: '550px',
                          tableLayout: 'fixed',
                          borderCollapse: 'collapse',
                          fontSize: '12px',
                          '& th, & td': {
                            padding: '8px',
                            border: `1px solid ${theme.palette.divider}`,
                            textAlign: 'left',
                            verticalAlign: 'middle',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          },
                          '& th': {
                            backgroundColor: theme.palette.mode === 'dark'
                              ? 'rgba(18, 18, 18, 0.95)'
                              : 'rgba(255, 255, 255, 0.95)',
                            fontWeight: 600,
                            position: 'sticky',
                            top: 0,
                            zIndex: 10,
                            boxShadow: theme.palette.mode === 'dark'
                              ? '0 2px 4px rgba(0, 0, 0, 0.3)'
                              : '0 2px 4px rgba(0, 0, 0, 0.1)',
                          },
                          '& th:nth-of-type(1)': { width: '20%' }, // Title
                          '& th:nth-of-type(2)': { width: '10%' }, // Query Index
                          '& th:nth-of-type(3)': { width: '18%' }, // Source DF
                          '& th:nth-of-type(4)': { width: '20%' }, // Result Key
                          '& th:nth-of-type(5)': { width: '18%' }, // Dimension Column
                          '& th:nth-of-type(6)': { width: '14%' }, // Actions
                          '& tr': {
                            borderBottom: `1px solid ${theme.palette.divider}`,
                          },
                          '& td': {
                            wordBreak: 'break-word',
                          },
                        }}
                      >
                        <thead>
                          <tr>
                            <th>Title</th>
                            <th>Query Index</th>
                            <th>Source DF</th>
                            <th>Result Key</th>
                            <th>Dimension Column</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {editMappingsStructure.kpis.map((kpi: any, idx: number) => (
                            <tr key={idx}>
                              <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {kpi.title || `KPI ${idx + 1}`}
                              </td>
                              <td>
                                <TextField
                                  type='number'
                                  value={kpi.query_index ?? ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.kpis[idx] = {
                                      ...newStructure.kpis[idx],
                                      query_index: e.target.value ? parseInt(e.target.value) : null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='0'
                                />
                              </td>
                              <td>
                                <TextField
                                  type='text'
                                  value={kpi.source_df_name || ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.kpis[idx] = {
                                      ...newStructure.kpis[idx],
                                      source_df_name: e.target.value || null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='df1, dashboard_results...'
                                />
                              </td>
                              <td>
                                <TextField
                                  type='text'
                                  value={kpi.result_key || ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.kpis[idx] = {
                                      ...newStructure.kpis[idx],
                                      result_key: e.target.value || null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='total_sites, chart1_regional_sites...'
                                />
                              </td>
                              <td>
                                <TextField
                                  type='text'
                                  value={kpi.dimension_column || ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.kpis[idx] = {
                                      ...newStructure.kpis[idx],
                                      dimension_column: e.target.value || null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='Region, Commercial Category...'
                                />
                              </td>
                              <td>
                                <Stack direction='row' gap={0.5} justifyContent='center'>
                                  <Tooltip title='Move up' arrow>
                                    <IconButton
                                      size='small'
                                      onClick={() => swapKpiUp(idx)}
                                      disabled={idx === 0 || isSavingMappings}
                                      sx={{
                                        padding: '6px',
                                        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                        borderRadius: '6px',
                                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                        color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                        '&:hover': {
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                          borderColor: '#820263',
                                          color: '#820263',
                                          transform: 'translateY(-2px)',
                                        },
                                        '&:disabled': {
                                          opacity: 0.4,
                                          borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                          color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                          cursor: 'not-allowed',
                                        },
                                        transition: 'all 0.2s ease-in-out',
                                      }}
                                    >
                                      <SvgIcon sx={{ fontSize: '14px' }}>
                                        <FontAwesomeIcon icon={faChevronUp} />
                                      </SvgIcon>
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title='Move down' arrow>
                                    <IconButton
                                      size='small'
                                      onClick={() => swapKpiDown(idx)}
                                      disabled={idx >= editMappingsStructure.kpis.length - 1 || isSavingMappings}
                                      sx={{
                                        padding: '6px',
                                        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                        borderRadius: '6px',
                                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                        color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                        '&:hover': {
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                          borderColor: '#820263',
                                          color: '#820263',
                                          transform: 'translateY(2px)',
                                        },
                                        '&:disabled': {
                                          opacity: 0.4,
                                          borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                          color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                          cursor: 'not-allowed',
                                        },
                                        transition: 'all 0.2s ease-in-out',
                                      }}
                                    >
                                      <SvgIcon sx={{ fontSize: '14px' }}>
                                        <FontAwesomeIcon icon={faChevronDown} />
                                      </SvgIcon>
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Box>
                    </Box>
                  </Box>
                )}

                {/* Charts Section */}
                {editMappingsStructure.charts && editMappingsStructure.charts.length > 0 && (
                  <Box sx={{ flexShrink: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <Typography variant='subtitle2' sx={{ fontSize: '14px', fontWeight: 600, mb: 1 }}>
                      Charts
                    </Typography>
                    <Box sx={{
                      overflowX: 'auto',
                      position: 'relative',
                    }}>
                      <Box
                        component='table'
                        sx={{
                          width: '100%',
                          minWidth: '550px',
                          tableLayout: 'fixed',
                          borderCollapse: 'collapse',
                          fontSize: '12px',
                          '& th, & td': {
                            padding: '8px',
                            border: `1px solid ${theme.palette.divider}`,
                            textAlign: 'left',
                            verticalAlign: 'middle',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          },
                          '& th': {
                            backgroundColor: theme.palette.mode === 'dark'
                              ? 'rgba(18, 18, 18, 0.95)'
                              : 'rgba(255, 255, 255, 0.95)',
                            fontWeight: 600,
                            position: 'sticky',
                            top: 0,
                            zIndex: 10,
                            boxShadow: theme.palette.mode === 'dark'
                              ? '0 2px 4px rgba(0, 0, 0, 0.3)'
                              : '0 2px 4px rgba(0, 0, 0, 0.1)',
                          },
                          '& th:nth-of-type(1)': { width: '20%' }, // Title
                          '& th:nth-of-type(2)': { width: '10%' }, // Query Index
                          '& th:nth-of-type(3)': { width: '18%' }, // Source DF
                          '& th:nth-of-type(4)': { width: '20%' }, // Result Key
                          '& th:nth-of-type(5)': { width: '18%' }, // Dimension Column
                          '& th:nth-of-type(6)': { width: '14%' }, // Actions
                          '& tr': {
                            borderBottom: `1px solid ${theme.palette.divider}`,
                          },
                          '& td': {
                            wordBreak: 'break-word',
                          },
                        }}
                      >
                        <thead>
                          <tr>
                            <th>Title</th>
                            <th>Query Index</th>
                            <th>Source DF</th>
                            <th>Result Key</th>
                            <th>Dimension Column</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {editMappingsStructure.charts.map((chart: any, idx: number) => (
                            <tr key={idx}>
                              <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {chart.title || `Chart ${idx + 1}`}
                              </td>
                              <td>
                                <TextField
                                  type='number'
                                  value={chart.query_index ?? ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.charts[idx] = {
                                      ...newStructure.charts[idx],
                                      query_index: e.target.value ? parseInt(e.target.value) : null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='0'
                                />
                              </td>
                              <td>
                                <TextField
                                  type='text'
                                  value={chart.source_df_name || ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.charts[idx] = {
                                      ...newStructure.charts[idx],
                                      source_df_name: e.target.value || null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='df_region, dashboard_results...'
                                />
                              </td>
                              <td>
                                <TextField
                                  type='text'
                                  value={chart.result_key || ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.charts[idx] = {
                                      ...newStructure.charts[idx],
                                      result_key: e.target.value || null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='chart1_regional_sites...'
                                />
                              </td>
                              <td>
                                <TextField
                                  type='text'
                                  value={chart.dimension_column || ''}
                                  onChange={e => {
                                    const newStructure = { ...editMappingsStructure };
                                    newStructure.charts[idx] = {
                                      ...newStructure.charts[idx],
                                      dimension_column: e.target.value || null,
                                    };
                                    updateMappingsStructure(newStructure);
                                  }}
                                  size='small'
                                  fullWidth
                                  placeholder='Region, City...'
                                />
                              </td>
                              <td>
                                <Stack direction='row' gap={0.5} justifyContent='center'>
                                  <Tooltip title='Move up' arrow>
                                    <IconButton
                                      size='small'
                                      onClick={() => swapChartUp(idx)}
                                      disabled={idx === 0 || isSavingMappings}
                                      sx={{
                                        padding: '6px',
                                        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                        borderRadius: '6px',
                                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                        color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                        '&:hover': {
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                          borderColor: '#820263',
                                          color: '#820263',
                                          transform: 'translateY(-2px)',
                                        },
                                        '&:disabled': {
                                          opacity: 0.4,
                                          borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                          color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                          cursor: 'not-allowed',
                                        },
                                        transition: 'all 0.2s ease-in-out',
                                      }}
                                    >
                                      <SvgIcon sx={{ fontSize: '14px' }}>
                                        <FontAwesomeIcon icon={faChevronUp} />
                                      </SvgIcon>
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title='Move down' arrow>
                                    <IconButton
                                      size='small'
                                      onClick={() => swapChartDown(idx)}
                                      disabled={idx >= editMappingsStructure.charts.length - 1 || isSavingMappings}
                                      sx={{
                                        padding: '6px',
                                        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                        borderRadius: '6px',
                                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                        color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                        '&:hover': {
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                          borderColor: '#820263',
                                          color: '#820263',
                                          transform: 'translateY(2px)',
                                        },
                                        '&:disabled': {
                                          opacity: 0.4,
                                          borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                          color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                          cursor: 'not-allowed',
                                        },
                                        transition: 'all 0.2s ease-in-out',
                                      }}
                                    >
                                      <SvgIcon sx={{ fontSize: '14px' }}>
                                        <FontAwesomeIcon icon={faChevronDown} />
                                      </SvgIcon>
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Box>
                    </Box>
                  </Box>
                )}

                {/* Column Mappings Section */}
                <Box sx={{ flexShrink: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexShrink: 0 }}>
                    <Typography variant='subtitle2' sx={{ fontSize: '14px', fontWeight: 600 }}>
                      Column Mappings (for Drilldown Pattern Matching)
                    </Typography>
                    <IconButton
                      size='small'
                      onClick={() => setColumnMappingsExpanded(!columnMappingsExpanded)}
                      sx={{ padding: '4px' }}
                    >
                      <SvgIcon sx={{ fontSize: '14px' }}>
                        <FontAwesomeIcon icon={columnMappingsExpanded ? faChevronDown : faChevronUp} />
                      </SvgIcon>
                    </IconButton>
                  </Box>
                  <Collapse in={columnMappingsExpanded}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Typography
                        variant='caption'
                        sx={{
                          fontSize: '12px',
                          color: 'text.secondary',
                          mb: 1,
                          display: 'block',
                        }}
                      >
                        Configure custom patterns to map dimension_column values to DataFrame column names during drilldowns. These mappings are dashboard-specific and user-specific.
                      </Typography>
                      <Box>
                        <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5, display: 'block' }}>
                          Suffixes to Remove (JSON array format)
                        </Typography>
                        <TextField
                          multiline
                          fullWidth
                          value={JSON.stringify(columnMappings.suffixes || [], null, 2)}
                          onChange={e => {
                            try {
                              const parsed = JSON.parse(e.target.value || '[]');
                              setColumnMappings({ ...columnMappings, suffixes: Array.isArray(parsed) ? parsed : [] });
                              const newStructure = { ...editMappingsStructure, column_mappings: { ...columnMappings, suffixes: Array.isArray(parsed) ? parsed : [] } };
                              updateMappingsStructure(newStructure);
                            } catch (e) {
                              // Invalid JSON, ignore
                            }
                          }}
                          size='small'
                          rows={3}
                          sx={{
                            '& .MuiInputBase-root': {
                              fontFamily: 'monospace',
                              fontSize: '11px',
                            },
                            '& .MuiInputBase-input': {
                              resize: 'vertical',
                              minHeight: '60px',
                            },
                          }}
                          placeholder='["_distribution", "_status", ...]'
                          variant='outlined'
                        />
                        <Typography
                          variant='caption'
                          sx={{
                            fontSize: '11px',
                            color: 'text.secondary',
                            mt: 0.5,
                            display: 'block',
                            fontStyle: 'italic',
                          }}
                        >
                          JSON array of suffixes to remove from dimension_column before matching (e.g., "region_distribution" → "region")
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5, display: 'block' }}>
                          Prefixes to Remove (JSON array format)
                        </Typography>
                        <TextField
                          multiline
                          fullWidth
                          value={JSON.stringify(columnMappings.prefixes || [], null, 2)}
                          onChange={e => {
                            try {
                              const parsed = JSON.parse(e.target.value || '[]');
                              setColumnMappings({ ...columnMappings, prefixes: Array.isArray(parsed) ? parsed : [] });
                              const newStructure = { ...editMappingsStructure, column_mappings: { ...columnMappings, prefixes: Array.isArray(parsed) ? parsed : [] } };
                              updateMappingsStructure(newStructure);
                            } catch (e) {
                              // Invalid JSON, ignore
                            }
                          }}
                          size='small'
                          rows={3}
                          sx={{
                            '& .MuiInputBase-root': {
                              fontFamily: 'monospace',
                              fontSize: '11px',
                            },
                            '& .MuiInputBase-input': {
                              resize: 'vertical',
                              minHeight: '60px',
                            },
                          }}
                          placeholder='["top_20_", ...]'
                          variant='outlined'
                        />
                        <Typography
                          variant='caption'
                          sx={{
                            fontSize: '11px',
                            color: 'text.secondary',
                            mt: 0.5,
                            display: 'block',
                            fontStyle: 'italic',
                          }}
                        >
                          JSON array of prefixes to remove from dimension_column before matching (e.g., "top_20_region" → "region")
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5, display: 'block' }}>
                          Keyword Mappings (JSON format)
                        </Typography>
                        <TextField
                          multiline
                          fullWidth
                          value={JSON.stringify(columnMappings.keyword_mappings || {}, null, 2)}
                          onChange={e => {
                            try {
                              const parsed = JSON.parse(e.target.value || '{}');
                              setColumnMappings({ ...columnMappings, keyword_mappings: typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {} });
                              const newStructure = { ...editMappingsStructure, column_mappings: { ...columnMappings, keyword_mappings: typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {} } };
                              updateMappingsStructure(newStructure);
                            } catch (e) {
                              // Invalid JSON, ignore
                            }
                          }}
                          size='small'
                          rows={4}
                          sx={{
                            '& .MuiInputBase-root': {
                              fontFamily: 'monospace',
                              fontSize: '11px',
                            },
                            '& .MuiInputBase-input': {
                              resize: 'vertical',
                              minHeight: '80px',
                            },
                          }}
                          placeholder='{"region": ["Region"], "province": ["Province"], ...}'
                          variant='outlined'
                        />
                        <Typography
                          variant='caption'
                          sx={{
                            fontSize: '11px',
                            color: 'text.secondary',
                            mt: 0.5,
                            display: 'block',
                            fontStyle: 'italic',
                          }}
                        >
                          JSON object mapping keywords to possible DataFrame column name variations (e.g., {`{"region": ["Region"], "province": ["Province"]}`})
                        </Typography>
                      </Box>
                    </Box>
                  </Collapse>
                </Box>

                {/* JSON Editor (Collapsible) */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexShrink: 0 }}>
                    <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary' }}>
                      Advanced: Edit Raw JSON
                    </Typography>
                    <IconButton
                      size='small'
                      onClick={() => setJsonEditorExpanded(!jsonEditorExpanded)}
                      sx={{ padding: '4px' }}
                    >
                      <SvgIcon sx={{ fontSize: '14px' }}>
                        <FontAwesomeIcon icon={jsonEditorExpanded ? faChevronDown : faChevronUp} />
                      </SvgIcon>
                    </IconButton>
                  </Box>
                  <Collapse in={jsonEditorExpanded}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                      <TextField
                        multiline
                        fullWidth
                        value={editMappingsText}
                        onChange={e => {
                          setEditMappingsText(e.target.value);
                          try {
                            const parsed = JSON.parse(e.target.value);
                            const normalizedParsed = {
                              kpis: (parsed.kpis || []).map((kpi: any) => ({
                                ...kpi,
                                result_key: kpi.result_key || null,
                                dimension_column: kpi.dimension_column || null,
                              })),
                              charts: (parsed.charts || []).map((chart: any) => ({
                                ...chart,
                                result_key: chart.result_key || null,
                                dimension_column: chart.dimension_column || null,
                              })),
                            };
                            setEditMappingsStructure(normalizedParsed);
                          } catch (e) {
                            // Invalid JSON, ignore
                          }
                        }}
                        rows={5}
                        sx={{
                          '& .MuiInputBase-root': {
                            fontFamily: 'monospace',
                            fontSize: '11px',
                          },
                          '& .MuiInputBase-input': {
                            padding: '8px',
                            lineHeight: '1.5',
                            resize: 'vertical',
                            minHeight: '50px',
                            overflow: 'hidden',
                          },
                        }}
                        placeholder='Enter JSON structure here...'
                        variant='outlined'
                      />
                    </Box>
                  </Collapse>
                </Box>
              </Box>
            </>
          )}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 2,
            padding: '16px 24px',
            borderTop: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Button
            variant='outlined'
            onClick={onClose}
            disabled={isSavingMappings}
            sx={{
              textTransform: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
              color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
              '&:hover': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
              },
              '&:disabled': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={onSave}
            disabled={isSavingMappings}
            sx={{
              textTransform: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              backgroundColor: theme.palette.primary.main,
              color: '#ffffff',
              '&:hover': {
                backgroundColor: theme.palette.primary.main,
              },
              '&:disabled': {
                backgroundColor: theme.palette.primary.main,
                opacity: 0.6,
                color: '#ffffff',
              },
            }}
          >
            {isSavingMappings ? 'Saving...' : 'Save Mappings'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default EditMappingsModal;

