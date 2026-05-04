'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { PermissionDTO } from '@/types/role';

export type CrudAction = 'view' | 'create' | 'edit' | 'delete';

const CRUD_ACTIONS: CrudAction[] = ['view', 'create', 'edit', 'delete'];

const ACTION_HEADER: Record<CrudAction, string> = {
  view: 'VIEW',
  create: 'CREATE',
  edit: 'EDIT',
  delete: 'DELETE',
};

function normalizeActionToken(raw: string): CrudAction | null {
  const s = raw.trim().toLowerCase();
  if (['view', 'read', 'get', 'list'].includes(s)) return 'view';
  if (['create', 'add', 'insert'].includes(s)) return 'create';
  if (['edit', 'update', 'modify'].includes(s)) return 'edit';
  if (['delete', 'remove', 'destroy'].includes(s)) return 'delete';
  return null;
}

function humanizeSegment(value: string): string {
  const spaced = value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[._:-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!spaced) return value;
  return spaced.replace(/\b\w/g, (c) => c.toUpperCase());
}

function parsePermissionId(permissionId: string): { resourceKey: string; action: CrudAction | null } {
  const dash = permissionId.match(/^\s*(.+?)\s*[-–—]\s*(.+?)\s*$/);
  if (dash) {
    const act = normalizeActionToken(dash[2]);
    if (act) {
      return { resourceKey: dash[1].trim(), action: act };
    }
  }

  const lastDot = permissionId.lastIndexOf('.');
  const lastColon = permissionId.lastIndexOf(':');
  const sep = Math.max(lastDot, lastColon);
  if (sep > 0 && sep < permissionId.length - 1) {
    const left = permissionId.slice(0, sep).trim();
    const right = permissionId.slice(sep + 1).trim();
    const act = normalizeActionToken(right);
    if (act && left.length > 0) {
      return { resourceKey: left, action: act };
    }
  }

  const lastUs = permissionId.lastIndexOf('_');
  if (lastUs > 0 && lastUs < permissionId.length - 1) {
    const left = permissionId.slice(0, lastUs).trim();
    const right = permissionId.slice(lastUs + 1).trim();
    const act = normalizeActionToken(right);
    if (act && left.length > 0) {
      return { resourceKey: left, action: act };
    }
  }

  return { resourceKey: permissionId, action: null };
}

export interface ResourcePermissionRow {
  id: string;
  title: string;
  subtitle: string;
  highRisk: boolean;
  /** Permission id for each standard action; undefined means no such permission exists for this resource row */
  byAction: Record<CrudAction, string | undefined>;
  /** True when the API returned a single unstructured token; only VIEW is wired */
  atomic: boolean;
}

export function buildResourceRows(permissionIds: string[]): ResourcePermissionRow[] {
  const merged = new Map<string, Partial<Record<CrudAction, string>> & { _atomic?: boolean }>();

  for (const id of permissionIds) {
    const { resourceKey, action } = parsePermissionId(id);
    if (!merged.has(resourceKey)) {
      merged.set(resourceKey, {});
    }
    const slot = merged.get(resourceKey)!;
    if (action) {
      slot[action] = id;
    } else {
      slot.view = id;
      slot._atomic = true;
    }
  }

  const rows: ResourcePermissionRow[] = [];
  for (const [resourceKey, slot] of merged.entries()) {
    const atomic = Boolean(slot._atomic);
    const segments = resourceKey.split(/[.:]/).filter(Boolean);
    const title = humanizeSegment(segments.length ? segments[segments.length - 1] : resourceKey);
    const subtitle =
      segments.length > 1 ? humanizeSegment(segments.slice(0, -1).join(' · ')) : humanizeSegment(resourceKey);
    const highRisk = /config|admin|permission|security|role/i.test(resourceKey);

    rows.push({
      id: resourceKey,
      title,
      subtitle: subtitle === title ? '' : subtitle,
      highRisk,
      atomic,
      byAction: {
        view: slot.view,
        create: slot.create,
        edit: slot.edit,
        delete: slot.delete,
      },
    });
  }

  return rows;
}

function matrixCounts(rows: ResourcePermissionRow[], selected: Set<string>): { selected: number; total: number } {
  let total = 0;
  let sel = 0;
  for (const row of rows) {
    for (const action of CRUD_ACTIONS) {
      const pid = row.byAction[action];
      if (!pid) continue;
      total += 1;
      if (selected.has(pid)) sel += 1;
    }
  }
  return { selected: sel, total };
}

function formatModuleTitle(moduleId: string): string {
  return humanizeSegment(moduleId.replace(/[-_]+/g, ' '));
}

function moduleScopeDescription(moduleId: string): string {
  const k = moduleId.toLowerCase();
  if (k.includes('ticket')) return 'Operational ticket workflow';
  if (k.includes('asset')) return 'Asset records and lifecycle';
  if (k.includes('location')) return 'Sites, maps, and facility data';
  if (k.includes('project')) return 'Project delivery and collaboration';
  if (k.includes('user') || k.includes('role')) return 'Users, roles, and access';
  return 'Configure access for this module.';
}

export interface RoleModulePermissionsPanelProps {
  modules: PermissionDTO[];
  selectedPermissionIds: string[];
  onChange: (next: string[]) => void;
}

/**
 * Module-scoped permission matrix: accordion per API module, checkboxes for VIEW/CREATE/EDIT/DELETE
 * derived from flat permission strings (dot/colon/dash/action conventions).
 */
export function RoleModulePermissionsPanel({ modules, selectedPermissionIds, onChange }: RoleModulePermissionsPanelProps): React.JSX.Element {
  const selectedSet = useMemo(() => new Set(selectedPermissionIds), [selectedPermissionIds]);

  const rowsByModule = useMemo(() => {
    return modules.map((m) => ({
      module: m,
      rows: buildResourceRows(m.permissions),
    }));
  }, [modules]);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!modules.length) return;
    setExpanded((prev) => {
      if (Object.keys(prev).length > 0) return prev;
      return { [modules[0].moduleId]: true };
    });
  }, [modules]);

  const togglePermission = useCallback(
    (permissionId: string, checked: boolean) => {
      if (!permissionId) return;
      const next = new Set(selectedPermissionIds);
      if (checked) next.add(permissionId);
      else next.delete(permissionId);
      onChange(Array.from(next));
    },
    [onChange, selectedPermissionIds]
  );

  const applyModulePreset = useCallback(
    (module: PermissionDTO, rows: ResourcePermissionRow[], mode: 'view' | 'full' | 'clear') => {
      const moduleSet = new Set(module.permissions);
      const outside = selectedPermissionIds.filter((id) => !moduleSet.has(id));

      if (mode === 'clear') {
        onChange(outside);
        return;
      }

      if (mode === 'full') {
        onChange(Array.from(new Set([...outside, ...module.permissions])));
        return;
      }

      const toAdd: string[] = [];
      for (const row of rows) {
        const vid = row.byAction.view;
        if (vid) toAdd.push(vid);
      }
      onChange(Array.from(new Set([...outside, ...toAdd])));
    },
    [onChange, selectedPermissionIds]
  );

  if (!modules.length) {
    return (
      <Typography variant='body2' color='text.secondary'>
        No permissions available for this tenant.
      </Typography>
    );
  }

  return (
    <Stack spacing={1}>
      {rowsByModule.map(({ module, rows }) => {
        const { selected: selCount, total: totalCells } = matrixCounts(rows, selectedSet);
        const expandedState = Boolean(expanded[module.moduleId]);

        return (
          <Accordion
            key={module.moduleId}
            disableGutters
            elevation={0}
            expanded={expandedState}
            onChange={(_, isExpanded) => setExpanded((prev) => ({ ...prev, [module.moduleId]: isExpanded }))}
            sx={{
              border: (theme) => `1px solid ${theme.palette.divider}`,
              borderRadius: '12px !important',
              boxShadow: 'none',
              '&:before': { display: 'none' },
              overflow: 'hidden',
              '&:hover': {
                border: (theme) => `1px solid ${theme.palette.primary.main}`,
              },
              '&.Mui-expanded': {
                border: (theme) => `1px solid ${theme.palette.primary.main}`,
              },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreRoundedIcon />}
              sx={{
                px: 2,
                py: 1.5,
                minHeight: 58,
                alignItems: 'center',
                flexDirection: 'row-reverse',
                '& .MuiAccordionSummary-expandIconWrapper': {
                  mr: 1.25,
                },
                '& .MuiAccordionSummary-content': {
                  my: 1,
                },
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems='center' justifyContent='space-between'>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant='subtitle2' sx={{ color: 'text.primary', fontWeight: 600 }}>
                      {formatModuleTitle(module.moduleId)}
                    </Typography>
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                      {selCount} of {totalCells} selected · {moduleScopeDescription(module.moduleId)}
                    </Typography>
                  </Box>
                  {expandedState ? (
                    <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap sx={{ flexShrink: 0, "& .MuiButton-root": { fontSize: '14px' } }} onClick={(e) => e.stopPropagation()}>
                      <Button size='small' variant='text' onClick={() => applyModulePreset(module, rows, 'view')}>
                        View only
                      </Button>
                      <Button size='small' variant='text' onClick={() => applyModulePreset(module, rows, 'full')}>
                        Full access
                      </Button>
                      <Button size='small' variant='text' color='inherit' onClick={() => applyModulePreset(module, rows, 'clear')}>
                        Clear
                      </Button>
                    </Stack>
                  ) : null}
                </Stack>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ px: 0, pt: 0, pb: 0 }}>
              <TableContainer>
                <Table size='small' sx={{ tableLayout: 'fixed' }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell sx={{ fontWeight: 600, width: '44%' }}>RESOURCE</TableCell>
                      {CRUD_ACTIONS.map((a) => (
                        <TableCell key={a} align='center' sx={{ fontWeight: 600, width: '14%' }}>
                          {ACTION_HEADER[a]}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell sx={{ verticalAlign: 'top', py: 1.5 }}>
                          <Stack spacing={0.5} alignItems='flex-start'>
                            <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
                              <Typography variant='body2' fontWeight={600}>
                                {row.title}
                              </Typography>
                              {row.highRisk ? (
                                <Chip size='small' label='HIGH RISK' color='warning' variant='outlined' sx={{ height: 22, fontSize: 11 }} />
                              ) : null}
                            </Stack>
                            {row.subtitle ? (
                              <Typography variant='caption' color='text.secondary'>
                                {row.subtitle}
                              </Typography>
                            ) : null}
                          </Stack>
                        </TableCell>
                        {CRUD_ACTIONS.map((action) => {
                          const pid = row.byAction[action];
                          const disabled = !pid || (row.atomic && action !== 'view');
                          const checked = pid ? selectedSet.has(pid) : false;
                          return (
                            <TableCell key={action} align='center' sx={{ verticalAlign: 'middle' }}>
                              <Checkbox
                                size='small'
                                checked={checked}
                                disabled={disabled}
                                inputProps={{
                                  'aria-label': `${row.title} ${ACTION_HEADER[action]}`,
                                }}
                                onChange={(e) => {
                                  if (!pid) return;
                                  togglePermission(pid, e.target.checked);
                                }}
                              />
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Stack>
  );
}
