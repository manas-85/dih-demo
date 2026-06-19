'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction, type SyntheticEvent } from 'react';
import dagre from '@dagrejs/dagre';
import {
  Box,
  Button,
  Card,
  Checkbox,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp, faMagnifyingGlass, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import {
  Background,
  BaseEdge,
  Controls,
  Edge,
  EdgeLabelRenderer,
  EdgeProps,
  Handle,
  MarkerType,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getSmoothStepPath,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { EntityBucket, GroupStructureRow } from './group-structure-data';

const NODE_WIDTH = 188;
const NODE_HEIGHT = 148;
const EXPAND_BTN_OVERHANG = 14;
const EDGE_COLOR = '#0F766E';

const BUCKET_BORDER: Record<EntityBucket, string> = {
  GROUP: '#0369A1',
  SPVS: '#0F766E',
  OPCOS: '#64748B',
  WINDDOWN: '#C2410C',
};

type AppliedFilters = {
  layer: string[];
  kyc: string[];
  lifecycle: string[];
  jurisdiction: string[];
  options: string[];
};

interface EntityNodeData extends Record<string, unknown> {
  row: GroupStructureRow;
  hasChildren: boolean;
  isExpanded: boolean;
}

type HierarchyNodeActions = {
  onEntityClick: (row: GroupStructureRow) => void;
  onToggleExpand: (nodeId: string) => void;
};

const HierarchyNodeActionsContext = createContext<HierarchyNodeActions | null>(null);

function stopFlowPointerEvent(event: SyntheticEvent) {
  event.stopPropagation();
  event.preventDefault();
}

function getParentId(row: GroupStructureRow): string | null {
  if (row.hierarchy.length <= 1) return null;
  return row.hierarchy.slice(0, -1).join('/');
}

function getChildren(rows: GroupStructureRow[], parentId: string) {
  return rows.filter(row => getParentId(row) === parentId);
}

function buildCandidateIds(filteredRows: GroupStructureRow[], allRows: GroupStructureRow[]): Set<string> {
  const allById = new Map(allRows.map(row => [row.id, row]));
  const candidateIds = new Set<string>();

  filteredRows.forEach(row => {
    const segments = row.id.split('/');
    for (let index = 1; index <= segments.length; index += 1) {
      const ancestorId = segments.slice(0, index).join('/');
      if (allById.has(ancestorId)) candidateIds.add(ancestorId);
    }
  });

  return candidateIds;
}

function buildDisplayedRows(candidateIds: Set<string>, expandedIds: Set<string>, allRows: GroupStructureRow[]) {
  const displayed = new Set<string>();

  const walk = (rowId: string) => {
    if (!candidateIds.has(rowId)) return;
    displayed.add(rowId);
    if (!expandedIds.has(rowId)) return;
    getChildren(allRows, rowId).forEach(child => walk(child.id));
  };

  allRows.filter(row => row.hierarchy.length === 1).forEach(root => walk(root.id));
  return allRows.filter(row => displayed.has(row.id));
}

function layoutHierarchy(rows: GroupStructureRow[]) {
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: 'TB',
    ranksep: 88,
    nodesep: 28,
    marginx: 56,
    marginy: 56,
  });

  rows.forEach(row => {
    graph.setNode(row.id, { width: NODE_WIDTH, height: NODE_HEIGHT + EXPAND_BTN_OVERHANG });
  });

  rows.forEach(row => {
    const parentId = getParentId(row);
    if (parentId && rows.some(candidate => candidate.id === parentId)) {
      graph.setEdge(parentId, row.id);
    }
  });

  dagre.layout(graph);

  return rows.reduce<Record<string, { x: number; y: number }>>((acc, row) => {
    const node = graph.node(row.id);
    acc[row.id] = {
      x: node.x - NODE_WIDTH / 2,
      y: node.y - NODE_HEIGHT / 2,
    };
    return acc;
  }, {});
}

function EntityHierarchyNode({ id, data }: NodeProps<Node<EntityNodeData>>) {
  const actions = useContext(HierarchyNodeActionsContext);
  const { row, hasChildren, isExpanded } = data;
  const bucketBorder = BUCKET_BORDER[row.bucket];
  const jurisdiction = row.jurisdiction.split(',')[0]?.trim() || row.jurisdiction;

  return (
    <Box
      className='nodrag nopan'
      sx={{
        width: NODE_WIDTH,
        minHeight: NODE_HEIGHT,
        pointerEvents: 'all',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        borderTop: `3px solid ${bucketBorder}`,
        bgcolor: 'background.paper',
        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.06)',
        px: 1.5,
        py: 1.5,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        overflow: 'visible',
        pb: hasChildren ? 2.5 : 1.5,
      }}
    >
      <Handle type='target' position={Position.Top} style={{ opacity: 0, width: 8, height: 8 }} />

      {row.blockers > 0 ? (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 7,
            height: 7,
            borderRadius: '50%',
            bgcolor: 'error.main',
          }}
        />
      ) : null}

      <Box
        className='nodrag nopan'
        onClick={event => {
          stopFlowPointerEvent(event);
          actions?.onEntityClick(row);
        }}
        onPointerDown={stopFlowPointerEvent}
        sx={{ width: '100%', cursor: 'pointer' }}
      >
        <Typography
          component='span'
          variant='subtitle2'
          fontWeight={800}
          color='primary.main'
          noWrap
          title={row.shortCode}
          sx={{
            display: 'block',
            width: '100%',
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          {row.shortCode}
        </Typography>
        <Typography
          component='span'
          variant='caption'
          color='text.secondary'
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: 34,
            lineHeight: 1.35,
            mt: 0.25,
            width: '100%',
          }}
          title={row.canonicalName}
        >
          {row.canonicalName}
        </Typography>
      </Box>

      <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ mt: 0.75 }}>
        {jurisdiction}
      </Typography>

      {row.kycReview !== '-' ? (
        <Box
          component='span'
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            mt: 1,
            height: 24,
            px: 1,
            borderRadius: 1,
            border: '1px solid #5EEAD4',
            bgcolor: '#F0FDFA',
            color: '#0F766E',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: 0.3,
          }}
        >
          {row.kycReview}
        </Box>
      ) : null}

      {row.blockers > 0 ? (
        <Stack
          direction='row'
          spacing={0.5}
          alignItems='center'
          sx={{ position: 'absolute', left: 10, bottom: 10 }}
        >
          <FontAwesomeIcon icon={faTriangleExclamation} style={{ color: '#EA580C', fontSize: 12 }} />
          <Typography variant='caption' color='warning.dark' fontWeight={700}>
            {row.blockers}
          </Typography>
        </Stack>
      ) : null}

      {hasChildren ? (
        <Box
          component='span'
          role='button'
          tabIndex={0}
          aria-label={isExpanded ? 'Collapse children' : 'Expand children'}
          className='nodrag nopan'
          onClick={event => {
            stopFlowPointerEvent(event);
            actions?.onToggleExpand(id);
          }}
          onPointerDown={stopFlowPointerEvent}
          onKeyDown={event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            actions?.onToggleExpand(id);
          }}
          sx={{
            position: 'absolute',
            left: '50%',
            bottom: -EXPAND_BTN_OVERHANG,
            transform: 'translateX(-50%)',
            zIndex: 2,
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            color: 'primary.main',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.12)',
            pointerEvents: 'all',
          }}
        >
          <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} style={{ fontSize: 12 }} />
        </Box>
      ) : null}

      <Handle type='source' position={Position.Bottom} style={{ opacity: 0, width: 8, height: 8 }} />
    </Box>
  );
}

const nodeTypes = { entity: EntityHierarchyNode };

interface OwnershipEdgeData extends Record<string, unknown> {
  label?: string;
}

function OwnershipEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  markerEnd,
}: EdgeProps<Edge<OwnershipEdgeData>>) {
  const connectorY = (sourceY + targetY) / 2;
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    centerY: connectorY,
  });

  const labelX = targetX;
  const labelY = connectorY;

  return (
    <>
      <BaseEdge id={id} path={edgePath} markerEnd={markerEnd} style={{ stroke: EDGE_COLOR, strokeWidth: 2 }} />
      {data?.label ? (
        <EdgeLabelRenderer>
          <Box
            className='nodrag nopan'
            sx={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              px: 0.75,
              py: 0.25,
              borderRadius: 0.5,
              bgcolor: 'background.paper',
              color: EDGE_COLOR,
              fontSize: '11px',
              fontWeight: 700,
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {data.label}
          </Box>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

const edgeTypes = { ownership: OwnershipEdge };

function formatOwnerPercent(value: number) {
  return `${value}%`;
}

function HierarchyCanvas({
  allRows,
  filteredRows,
  expandedIds,
  onExpandedIdsChange,
  onEntityClick,
}: {
  allRows: GroupStructureRow[];
  filteredRows: GroupStructureRow[];
  expandedIds: Set<string>;
  onExpandedIdsChange: Dispatch<SetStateAction<Set<string>>>;
  onEntityClick: (row: GroupStructureRow) => void;
}) {
  const { fitView } = useReactFlow();

  const candidateIds = useMemo(() => buildCandidateIds(filteredRows, allRows), [allRows, filteredRows]);
  const displayedRows = useMemo(() => buildDisplayedRows(candidateIds, expandedIds, allRows), [allRows, candidateIds, expandedIds]);

  const { nodes: layoutNodes, edges: layoutEdges } = useMemo(() => {
    const positions = layoutHierarchy(displayedRows);
    const displayedIdSet = new Set(displayedRows.map(row => row.id));

    const flowNodes: Node<EntityNodeData>[] = displayedRows.map(row => ({
      id: row.id,
      type: 'entity',
      position: positions[row.id] ?? { x: 0, y: 0 },
      data: {
        row,
        hasChildren: getChildren(allRows, row.id).some(child => candidateIds.has(child.id)),
        isExpanded: expandedIds.has(row.id),
      },
      draggable: false,
      selectable: true,
    }));

    const flowEdges: Edge[] = [];

    displayedRows.forEach(row => {
      const parentId = getParentId(row);
      if (!parentId || !displayedIdSet.has(parentId)) return;

      const label = row.ownerPercent == null ? undefined : formatOwnerPercent(row.ownerPercent);

      flowEdges.push({
        id: `${parentId}->${row.id}`,
        source: parentId,
        target: row.id,
        type: 'ownership',
        data: { label },
        style: { stroke: EDGE_COLOR, strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: EDGE_COLOR, width: 14, height: 14 },
      });
    });

    return { nodes: flowNodes, edges: flowEdges };
  }, [allRows, candidateIds, displayedRows, expandedIds]);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<EntityNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  useEffect(() => {
    setNodes(layoutNodes);
    setEdges(layoutEdges);
  }, [layoutEdges, layoutNodes, setEdges, setNodes]);

  const handleToggleExpand = useCallback(
    (nodeId: string) => {
      onExpandedIdsChange(prev => {
        const next = new Set(prev);
        if (next.has(nodeId)) next.delete(nodeId);
        else next.add(nodeId);
        return next;
      });
    },
    [onExpandedIdsChange]
  );

  const nodeActions = useMemo<HierarchyNodeActions>(
    () => ({
      onEntityClick,
      onToggleExpand: handleToggleExpand,
    }),
    [handleToggleExpand, onEntityClick]
  );

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      fitView({ padding: 0.2, duration: 250 });
    });
    return () => cancelAnimationFrame(frame);
  }, [edges.length, fitView, nodes.length]);

  return (
    <HierarchyNodeActionsContext.Provider value={nodeActions}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        minZoom={0.35}
        maxZoom={1.4}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        panOnScroll
        zoomOnPinch
        proOptions={{ hideAttribution: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <Background gap={24} size={1} color='#E8EDF2' />
        <Controls showInteractive={false} position='bottom-right' />
      </ReactFlow>
    </HierarchyNodeActionsContext.Provider>
  );
}

interface GroupStructureHierarchyViewProps {
  allRows: GroupStructureRow[];
  filteredRows: GroupStructureRow[];
  appliedFilters: AppliedFilters;
  onFiltersChange: (filters: AppliedFilters) => void;
  layerOptions: string[];
  kycOptions: string[];
  lifecycleOptions: string[];
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onEntityClick: (row: GroupStructureRow) => void;
  viewModeToggle: ReactNode;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function GroupStructureHierarchyView({
  allRows,
  filteredRows,
  appliedFilters,
  onFiltersChange,
  layerOptions,
  kycOptions,
  lifecycleOptions,
  searchQuery,
  onSearchQueryChange,
  onEntityClick,
  viewModeToggle,
  onExpandAll,
  onCollapseAll,
}: GroupStructureHierarchyViewProps) {
  const [showDeals, setShowDeals] = useState(false);
  const [jurisdictionQuery, setJurisdictionQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(allRows.filter(row => row.hierarchy.length <= 2).map(row => row.id))
  );

  const visibleCount = useMemo(
    () => buildDisplayedRows(buildCandidateIds(filteredRows, allRows), expandedIds, allRows).length,
    [allRows, expandedIds, filteredRows]
  );

  const applyJurisdictionFilter = useCallback(
    (value: string) => {
      const tokens = value
        .split(',')
        .map(token => token.trim())
        .filter(Boolean);
      onFiltersChange({ ...appliedFilters, jurisdiction: tokens });
    },
    [appliedFilters, onFiltersChange]
  );

  const handleExpandAll = () => {
    setExpandedIds(new Set(allRows.map(row => row.id)));
    onExpandAll();
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set(allRows.filter(row => row.hierarchy.length === 1).map(row => row.id)));
    onCollapseAll();
  };

  const filterSelectSx = {
    minWidth: 120,
    '& .MuiInputLabel-root': {
      fontSize: '11px',
      fontWeight: 700,
      letterSpacing: 0.5,
      textTransform: 'uppercase',
    },
  };

  const updateFilter = (key: keyof AppliedFilters, value: string[] | string, checked?: boolean) => {
    if (key === 'options' && typeof value === 'string') {
      const nextOptions = checked
        ? [...appliedFilters.options, value]
        : appliedFilters.options.filter(option => option !== value);
      onFiltersChange({ ...appliedFilters, options: nextOptions });
      return;
    }

    if (Array.isArray(value)) {
      onFiltersChange({ ...appliedFilters, [key]: value });
    }
  };

  return (
    <Stack spacing={0} sx={{ height: '100%' }}>
      <Box
        sx={{
          bgcolor: 'grey.50',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          px: 2,
          py: 1.5,
          mb: 1.5,
        }}
      >
        <Stack direction={{ xs: 'column', xl: 'row' }} spacing={1.5} alignItems={{ xl: 'center' }} justifyContent='space-between'>
          <Stack direction='row' flexWrap='wrap' useFlexGap spacing={1.5} alignItems='center'>
            <FormControl size='small' sx={filterSelectSx}>
              <InputLabel>Layer</InputLabel>
              <Select
                label='Layer'
                value={appliedFilters.layer[0] ?? 'all'}
                onChange={event => updateFilter('layer', event.target.value === 'all' ? [] : [event.target.value as string])}
              >
                <MenuItem value='all'>All</MenuItem>
                {layerOptions.map(option => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size='small' sx={{ ...filterSelectSx, minWidth: 150 }}>
              <InputLabel>KYC review</InputLabel>
              <Select
                label='KYC review'
                value={appliedFilters.kyc[0] ?? 'all'}
                onChange={event => updateFilter('kyc', event.target.value === 'all' ? [] : [event.target.value as string])}
              >
                <MenuItem value='all'>All</MenuItem>
                {kycOptions.map(option => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size='small' sx={{ ...filterSelectSx, minWidth: 140 }}>
              <InputLabel>Lifecycle</InputLabel>
              <Select
                label='Lifecycle'
                value={appliedFilters.lifecycle[0] ?? 'all'}
                onChange={event => updateFilter('lifecycle', event.target.value === 'all' ? [] : [event.target.value as string])}
              >
                <MenuItem value='all'>All</MenuItem>
                {lifecycleOptions.map(option => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size='small'
              label='Jurisdiction'
              placeholder='DIFC, Serbia...'
              value={jurisdictionQuery}
              onChange={event => setJurisdictionQuery(event.target.value)}
              onBlur={event => applyJurisdictionFilter(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter') applyJurisdictionFilter(jurisdictionQuery);
              }}
              sx={{
                minWidth: 200,
                '& .MuiInputLabel-root': {
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: 0.5,
                  textTransform: 'uppercase',
                },
              }}
            />

            <FormControlLabel
              control={
                <Checkbox
                  size='small'
                  checked={appliedFilters.options.includes('Has blocker')}
                  onChange={event => updateFilter('options', 'Has blocker', event.target.checked)}
                />
              }
              label={<Typography variant='body2'>Has blocker</Typography>}
            />
            <FormControlLabel
              control={
                <Checkbox
                  size='small'
                  checked={!appliedFilters.options.includes('Exclude external')}
                  onChange={event => updateFilter('options', 'Exclude external', !event.target.checked)}
                />
              }
              label={<Typography variant='body2'>Show external</Typography>}
            />
          </Stack>

          <Stack direction='row' spacing={1.5} alignItems='center' flexShrink={0}>
            <TextField
              size='small'
              placeholder='Search name / short code...'
              value={searchQuery}
              onChange={event => onSearchQueryChange(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <FontAwesomeIcon icon={faMagnifyingGlass} style={{ fontSize: 14, opacity: 0.55 }} />
                  </InputAdornment>
                ),
              }}
              sx={{ minWidth: 240, bgcolor: 'background.paper' }}
            />
            {viewModeToggle}
            <Typography variant='caption' color='text.secondary' sx={{ maxWidth: 220, display: { xs: 'none', lg: 'block' } }}>
              Source: PPT 23-May-2026 · Ikigai chart 19-May-2026
            </Typography>
          </Stack>
        </Stack>
      </Box>

      <Card
        sx={{
          flex: 1,
          minHeight: 0,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          alignItems={{ md: 'center' }}
          justifyContent='space-between'
          spacing={1}
          sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
        >
          <Typography variant='body2' color='text.secondary' fontWeight={600}>
            {visibleCount} visible · {filteredRows.length} of {allRows.length} entities
          </Typography>

          <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
            <FormControlLabel
              control={<Checkbox size='small' checked={showDeals} onChange={event => setShowDeals(event.target.checked)} />}
              label='Show deals'
            />
            <Button
              variant='text'
              size='small'
              onClick={handleExpandAll}
              startIcon={<FontAwesomeIcon icon={faChevronDown} />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Expand all
            </Button>
            <Button
              variant='text'
              size='small'
              onClick={handleCollapseAll}
              startIcon={<FontAwesomeIcon icon={faChevronUp} />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Collapse all
            </Button>
            <Button variant='outlined' size='small' sx={{ textTransform: 'none', fontWeight: 600 }}>
              Export
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            flex: 1,
            minHeight: 360,
            bgcolor: 'grey.50',
            '& .react-flow__nodes': { overflow: 'visible' },
            '& .react-flow__node': { pointerEvents: 'all', overflow: 'visible' },
            '& .react-flow__edge-label-renderer': { zIndex: 2 },
            '& .react-flow__node .nodrag': { pointerEvents: 'all' },
            '& .react-flow__pane': { cursor: 'grab' },
          }}
        >
          <ReactFlowProvider>
            <HierarchyCanvas
              allRows={allRows}
              filteredRows={filteredRows}
              expandedIds={expandedIds}
              onExpandedIdsChange={setExpandedIds}
              onEntityClick={onEntityClick}
            />
          </ReactFlowProvider>
        </Box>
      </Card>
    </Stack>
  );
}
