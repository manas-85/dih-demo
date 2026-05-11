'use client';

import { CSSProperties, Fragment, useEffect, useMemo, useRef, useState } from 'react';
import dagre from '@dagrejs/dagre';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faUsers } from '@fortawesome/pro-regular-svg-icons';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import {
  Background,
  BaseEdge,
  Connection,
  ConnectionLineType,
  Controls,
  Edge,
  EdgeLabelRenderer,
  EdgeProps,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  getSmoothStepPath,
  reconnectEdge,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

interface WorkflowStatusNode {
  id: string;
  statusName: string;
  color?: string | null;
  roleNames?: string[];
  hasMandatoryFields?: boolean;
}

interface WorkflowTransitionEdge {
  fromStatusId: string;
  toStatusId: string;
}

interface TransitionFlowViewProps {
  statuses: WorkflowStatusNode[];
  transitions: WorkflowTransitionEdge[];
  onMoveTransition: (fromStatusId: string, oldToStatusId: string, newToStatusId: string) => void;
  onCreateTransition: (fromStatusId: string, toStatusId: string) => void;
  onOpenAddTransitionDrawer: () => void;
  onDeleteTransition: (fromStatusId: string, toStatusId: string) => void;
}

interface WorkflowNodeData extends Record<string, unknown> {
  status: WorkflowStatusNode;
  nodeWidth: number;
  nodeHeight: number;
}

interface WorkflowCanvasEdgeData extends Record<string, unknown> {
  fromStatusId: string;
  toStatusId: string;
  isSelected: boolean;
  edgeOffset: number;
  onSelectEdge: (edgeId: string) => void;
  onDeleteTransition: (fromStatusId: string, toStatusId: string) => void;
}

const NODE_WIDTH = 330;
const NODE_HEIGHT = 64;
const MIN_NODE_WIDTH = 220;

const getNodeWidth = (statusName: string) => {
  // Approximate width for body2 text + right-side actions/icons.
  const estimatedTextWidth = Math.ceil(statusName.length * 8.2);
  const reservedRightArea = 120;
  return Math.max(MIN_NODE_WIDTH, estimatedTextWidth + reservedRightArea);
};

const getNodeHeight = (statusName: string, nodeWidth: number) => {
  void statusName;
  void nodeWidth;
  return NODE_HEIGHT;
};

const HANDLE_POINTS: Array<{ key: string; position: Position; style: CSSProperties }> = [
  { key: 'top-far-left', position: Position.Top, style: { left: '8%' } },
  { key: 'top-left', position: Position.Top, style: { left: '24%' } },
  { key: 'top-center', position: Position.Top, style: { left: '50%' } },
  { key: 'top-right', position: Position.Top, style: { left: '76%' } },
  { key: 'top-far-right', position: Position.Top, style: { left: '92%' } },
  { key: 'right-top', position: Position.Right, style: { top: '12%' } },
  { key: 'right-upper', position: Position.Right, style: { top: '30%' } },
  { key: 'right-center', position: Position.Right, style: { top: '50%' } },
  { key: 'right-lower', position: Position.Right, style: { top: '70%' } },
  { key: 'right-bottom', position: Position.Right, style: { top: '88%' } },
  { key: 'bottom-far-right', position: Position.Bottom, style: { left: '92%' } },
  { key: 'bottom-right', position: Position.Bottom, style: { left: '76%' } },
  { key: 'bottom-center', position: Position.Bottom, style: { left: '50%' } },
  { key: 'bottom-left', position: Position.Bottom, style: { left: '24%' } },
  { key: 'bottom-far-left', position: Position.Bottom, style: { left: '8%' } },
  { key: 'left-top', position: Position.Left, style: { top: '12%' } },
  { key: 'left-lower', position: Position.Left, style: { top: '70%' } },
  { key: 'left-center', position: Position.Left, style: { top: '50%' } },
  { key: 'left-upper', position: Position.Left, style: { top: '30%' } },
  { key: 'left-bottom', position: Position.Left, style: { top: '88%' } },
];

const SIDE_HANDLE_KEYS: Record<'top' | 'right' | 'bottom' | 'left', string[]> = {
  top: ['top-far-left', 'top-left', 'top-center', 'top-right', 'top-far-right'],
  right: ['right-top', 'right-upper', 'right-center', 'right-lower', 'right-bottom'],
  bottom: ['bottom-far-left', 'bottom-left', 'bottom-center', 'bottom-right', 'bottom-far-right'],
  left: ['left-top', 'left-upper', 'left-center', 'left-lower', 'left-bottom'],
};

const getHandleSide = (handleKey: string): 'top' | 'right' | 'bottom' | 'left' => {
  if (handleKey.startsWith('top-')) return 'top';
  if (handleKey.startsWith('right-')) return 'right';
  if (handleKey.startsWith('bottom-')) return 'bottom';
  return 'left';
};

const isHandleSideValidForDirection = (
  handleSide: 'top' | 'right' | 'bottom' | 'left',
  role: 'source' | 'target',
  sourcePos: { x: number; y: number },
  targetPos: { x: number; y: number }
) => {
  const dx = targetPos.x - sourcePos.x;
  const dy = targetPos.y - sourcePos.y;
  const isMostlyHorizontal = Math.abs(dx) >= Math.abs(dy);

  if (isMostlyHorizontal) {
    if (dx >= 0) {
      return role === 'source' ? handleSide !== 'left' : handleSide !== 'right';
    }
    return role === 'source' ? handleSide !== 'right' : handleSide !== 'left';
  }

  if (dy >= 0) {
    return role === 'source' ? handleSide !== 'top' : handleSide !== 'bottom';
  }
  return role === 'source' ? handleSide !== 'bottom' : handleSide !== 'top';
};

const getPrimarySidesByGeometry = (
  sourcePos: { x: number; y: number },
  targetPos: { x: number; y: number }
): { sourceSide: 'top' | 'right' | 'bottom' | 'left'; targetSide: 'top' | 'right' | 'bottom' | 'left' } => {
  const dx = targetPos.x - sourcePos.x;
  const dy = targetPos.y - sourcePos.y;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);

  // Prefer top/bottom lanes when vertical separation is substantial.
  const preferVertical = absDy >= 90 && absDy >= absDx * 0.55;

  if (!preferVertical) {
    return dx >= 0 ? { sourceSide: 'right', targetSide: 'left' } : { sourceSide: 'left', targetSide: 'right' };
  }

  return dy >= 0 ? { sourceSide: 'bottom', targetSide: 'top' } : { sourceSide: 'top', targetSide: 'bottom' };
};

const pickLaneHandleKey = (side: 'top' | 'right' | 'bottom' | 'left', laneIndex: number, totalOnSide: number) => {
  const keys = SIDE_HANDLE_KEYS[side];
  if (totalOnSide <= 1) return keys[Math.floor(keys.length / 2)];
  const slot = Math.round((laneIndex * (keys.length - 1)) / Math.max(1, totalOnSide - 1));
  return keys[Math.min(keys.length - 1, Math.max(0, slot))];
};

const getLaneCurvatureOffset = (laneIndex: number, totalOnSide: number) => {
  if (totalOnSide <= 1) return 0;
  const center = (totalOnSide - 1) / 2;
  return (laneIndex - center) * 12;
};

const getDiversifiedSide = (
  baseSide: 'top' | 'right' | 'bottom' | 'left',
  laneIndex: number,
  totalOnSide: number
): 'top' | 'right' | 'bottom' | 'left' => {
  void laneIndex;
  void totalOnSide;
  // Keep routes anchored to their computed side to avoid detours
  // that jump to top/bottom and produce incorrect-looking lines.
  return baseSide;
};

interface NodeRect {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const getBestHandleKeys = (
  sourcePos: { x: number; y: number },
  targetPos: { x: number; y: number },
  allNodes?: NodeRect[],
  sourceId?: string,
  targetId?: string
) => {
  void allNodes;
  void sourceId;
  void targetId;
  const dx = targetPos.x - sourcePos.x;
  const dy = targetPos.y - sourcePos.y;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  const preferVertical = absDy >= 90 && absDy >= absDx * 0.55;

  if (!preferVertical && absDx >= 40) {
    return dx >= 0 ? { source: 'right-center', target: 'left-center' } : { source: 'left-center', target: 'right-center' };
  }

  return dy >= 0 ? { source: 'bottom-center', target: 'top-center' } : { source: 'top-center', target: 'bottom-center' };
};

const getSeparatedHandleKeys = (sourcePos: { x: number; y: number }, targetPos: { x: number; y: number }, directionSide: 1 | -1) => {
  const dx = targetPos.x - sourcePos.x;
  const dy = targetPos.y - sourcePos.y;
  const isMostlyHorizontal = Math.abs(dx) >= Math.abs(dy);

  if (isMostlyHorizontal) {
    const useUpperLane = directionSide === 1;
    if (dx >= 0) {
      return useUpperLane ? { source: 'right-upper', target: 'left-upper' } : { source: 'right-lower', target: 'left-lower' };
    }
    return useUpperLane ? { source: 'left-upper', target: 'right-upper' } : { source: 'left-lower', target: 'right-lower' };
  }

  const useLeftLane = directionSide === 1;
  if (dy >= 0) {
    return useLeftLane ? { source: 'bottom-left', target: 'top-left' } : { source: 'bottom-right', target: 'top-right' };
  }
  return useLeftLane ? { source: 'top-left', target: 'bottom-left' } : { source: 'top-right', target: 'bottom-right' };
};

const getStatusStaggerOffset = (statusId: string) => {
  let hash = 0;
  for (let i = 0; i < statusId.length; i += 1) {
    hash = (hash * 31 + statusId.charCodeAt(i)) | 0;
  }
  const xBand = ((Math.abs(hash) % 5) - 2) * 26; // -52..52
  const yBand = ((Math.abs(hash >> 3) % 7) - 3) * 24; // -72..72
  return { x: xBand, y: yBand };
};

const getLayoutedPositions = (statuses: WorkflowStatusNode[], transitions: WorkflowTransitionEdge[], prior: Record<string, { x: number; y: number }>) => {
  const statusCount = statuses.length;
  const transitionCount = transitions.length;
  const density = statusCount > 0 ? transitionCount / statusCount : 0;
  const adaptiveRankSep = Math.min(280, Math.max(200, 180 + density * 22));
  const adaptiveNodeSep = Math.min(260, Math.max(150, 130 + density * 20));
  const adaptiveEdgeSep = Math.min(140, Math.max(80, 60 + density * 14));

  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({
    rankdir: 'LR',
    ranksep: adaptiveRankSep,
    nodesep: adaptiveNodeSep,
    edgesep: adaptiveEdgeSep,
    marginx: 64,
    marginy: 56,
    ranker: 'network-simplex',
    acyclicer: 'greedy',
  });

  statuses.forEach(status => {
    const nodeWidth = getNodeWidth(status.statusName);
    const nodeHeight = getNodeHeight(status.statusName, nodeWidth);
    graph.setNode(status.id, {
      width: nodeWidth,
      height: nodeHeight,
    });
  });

  transitions.forEach(transition => {
    graph.setEdge(transition.fromStatusId, transition.toStatusId);
  });

  dagre.layout(graph);

  return statuses.reduce<Record<string, { x: number; y: number }>>((acc, status) => {
    const node = graph.node(status.id);
    const stagger = getStatusStaggerOffset(status.id);
    if (!node) {
      acc[status.id] = prior[status.id] || { x: stagger.x, y: stagger.y };
      return acc;
    }

    const nodeWidth = getNodeWidth(status.statusName);
    const nodeHeight = getNodeHeight(status.statusName, nodeWidth);
    acc[status.id] = prior[status.id] || {
      x: node.x - nodeWidth / 2 + stagger.x,
      y: node.y - nodeHeight / 2 + stagger.y,
    };

    return acc;
  }, {});
};

const WorkflowStatusCardNode = ({ data }: NodeProps<Node<WorkflowNodeData>>) => {
  return (
    <Box
      className='workflow-node'
      sx={{
        width: data.nodeWidth,
        minHeight: data.nodeHeight,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        boxShadow: 1,
        display: 'flex',
        alignItems: 'center',
        px: 1.5,
        py: 1,
        gap: 1,
        position: 'relative',
      }}
    >
      {HANDLE_POINTS.map(point => (
        <Fragment key={point.key}>
          <Handle
            className='workflow-handle workflow-handle-source'
            id={`${point.key}-source`}
            type='source'
            position={point.position}
            style={{ ...point.style, width: 8, height: 8 }}
          />
          <Handle
            className='workflow-handle workflow-handle-target'
            id={`${point.key}-target`}
            type='target'
            position={point.position}
            style={{ ...point.style, width: 16, height: 16 }}
          />
        </Fragment>
      ))}

      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: '50%',
          flexShrink: 0,
          backgroundColor: data.status.color || '#9E9E9E',
        }}
      />

      <Tooltip title={data.status.statusName}>
        <Typography
          variant='body2'
          sx={{
            fontWeight: 600,
            whiteSpace: 'nowrap',
            maxWidth: 'none',
          }}
        >
          {data.status.statusName}
        </Typography>
      </Tooltip>

      <Stack
        direction='row'
        spacing={0.75}
        alignItems='center'
        sx={{
          ml: 'auto',
          pl: 1,
        }}
      >
        <Box sx={{ width: 18, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          {Boolean(data.status.roleNames?.length) && (
            <Tooltip title={data.status.roleNames?.join(', ') || ''} placement='top'>
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'primary.main',
                }}
              >
                <SvgIcon sx={{ fontSize: 16 }}>
                  <FontAwesomeIcon icon={faUsers} />
                </SvgIcon>
              </Box>
            </Tooltip>
          )}
        </Box>
        <Box sx={{ width: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          {data.status.hasMandatoryFields && (
            <Tooltip title='Mandatory fields checked' placement='top'>
              <Typography component='span' sx={{ color: 'error.main', fontWeight: 700, marginTop: '4px !important' }}>
                *
              </Typography>
            </Tooltip>
          )}
        </Box>
      </Stack>
    </Box>
  );
};

const WorkflowTransitionDeleteEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
}: EdgeProps<Edge<WorkflowCanvasEdgeData>>) => {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: 10,
    offset: Number(data?.edgeOffset ?? 0),
  });
  const isSelected = Boolean(data?.isSelected);
  const arrowAngle =
    targetPosition === Position.Left
      ? 0
      : targetPosition === Position.Right
        ? 180
        : targetPosition === Position.Top
          ? 90
          : -90;
  const arrowColor = isSelected ? '#1976d2' : '#6b7280';

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={undefined}
        style={{
          stroke: arrowColor,
          strokeWidth: isSelected ? 2.5 : 1.75,
          strokeLinecap: 'round',
        }}
      />
      <path
        d='M -8,-6 L 8,0 L -8,6 Z'
        fill={arrowColor}
        transform={`translate(${targetX} ${targetY}) rotate(${arrowAngle})`}
        pointerEvents='none'
      />
      <path
        d={edgePath}
        fill='none'
        stroke='transparent'
        strokeWidth={32}
        style={{ cursor: 'pointer' }}
        onClick={event => {
          event.stopPropagation();
          data?.onSelectEdge(id);
        }}
      />
      {isSelected && (
        <EdgeLabelRenderer>
          <Tooltip title='Delete Transition' placement='top'>
            <Box
              component='button'
              onClick={event => {
                event.stopPropagation();
                data?.onDeleteTransition(data.fromStatusId, data.toStatusId);
              }}
              sx={{
                position: 'absolute',
                transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
                width: 24,
                height: 24,
                borderRadius: '50%',
                border: '1px solid',
                borderColor: 'divider',
                backgroundColor: 'background.paper',
                color: 'error.main',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                p: 0,
                lineHeight: 1,
                boxShadow: 1,
                pointerEvents: 'all',
                '&:hover': {
                  borderColor: 'error.main',
                  backgroundColor: 'error.lighter',
                },
              }}
            >
              <SvgIcon sx={{ fontSize: 13 }}>
                <FontAwesomeIcon icon={faTrash} />
              </SvgIcon>
            </Box>
          </Tooltip>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

const nodeTypes = {
  workflowStatus: WorkflowStatusCardNode,
};

const edgeTypes = {
  workflowEdge: WorkflowTransitionDeleteEdge,
};

const TransitionFlowCanvas = ({
  statuses,
  transitions,
  onMoveTransition,
  onCreateTransition,
  onDeleteTransition,
}: Omit<TransitionFlowViewProps, 'onOpenAddTransitionDrawer'>) => {
  const reactFlow = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<WorkflowNodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const connectingSourceRef = useRef<string | null>(null);
  const didCreateConnectionRef = useRef(false);
  const [preferredHandleMap, setPreferredHandleMap] = useState<Record<string, { sourceHandle: string; targetHandle: string }>>({});

  const statusById = useMemo(() => new Map(statuses.map(status => [status.id, status])), [statuses]);

  useEffect(() => {
    const previousPositions = nodes.reduce<Record<string, { x: number; y: number }>>((acc, node) => {
      acc[node.id] = node.position;
      return acc;
    }, {});

    const positionedMap = getLayoutedPositions(statuses, transitions, previousPositions);

    const nextNodes: Node<WorkflowNodeData>[] = statuses.map(status => ({
      id: status.id,
      type: 'workflowStatus',
      position: positionedMap[status.id] || { x: 0, y: 0 },
      draggable: true,
      data: {
        status,
        nodeWidth: getNodeWidth(status.statusName),
        nodeHeight: getNodeHeight(status.statusName, getNodeWidth(status.statusName)),
      },
    }));

    const pairCountMap = new Map<string, number>();
    const pairDirectionOrdinalMap = new Map<string, number>();
    transitions.forEach(transition => {
      const undirectedPairKey = [transition.fromStatusId, transition.toStatusId].sort().join('__');
      pairCountMap.set(undirectedPairKey, (pairCountMap.get(undirectedPairKey) || 0) + 1);
    });

    const allNodeRects: NodeRect[] = statuses.map(s => {
      const w = getNodeWidth(s.statusName);
      return {
        id: s.id,
        x: positionedMap[s.id]?.x || 0,
        y: positionedMap[s.id]?.y || 0,
        width: w,
        height: getNodeHeight(s.statusName, w),
      };
    });

    const edgeBlueprints = transitions.map(transition => {
      const sourcePos = positionedMap[transition.fromStatusId] || { x: 0, y: 0 };
      const targetPos = positionedMap[transition.toStatusId] || { x: 0, y: 0 };
      let handles = getBestHandleKeys(sourcePos, targetPos, allNodeRects, transition.fromStatusId, transition.toStatusId);
      const edgeKey = `${transition.fromStatusId}-${transition.toStatusId}`;
      const preferredHandles = preferredHandleMap[edgeKey];

      const undirectedPairKey = [transition.fromStatusId, transition.toStatusId].sort().join('__');
      const pairCount = pairCountMap.get(undirectedPairKey) || 1;
      const edgeId = `${transition.fromStatusId}-${transition.toStatusId}`;
      const isSelected = selectedEdgeId === edgeId;

      // Keep single edges direct. For bidirectional/multi edges, separate lanes by direction.
      const [pairA, pairB] = undirectedPairKey.split('__');
      const canonicalDirectionKey = `${pairA}->${pairB}`;
      const currentDirectionKey = `${transition.fromStatusId}->${transition.toStatusId}`;
      const directionSide = currentDirectionKey === canonicalDirectionKey ? 1 : -1;
      const directionOrdinalKey = `${undirectedPairKey}::${currentDirectionKey}`;
      const directionOrdinal = pairDirectionOrdinalMap.get(directionOrdinalKey) || 0;
      pairDirectionOrdinalMap.set(directionOrdinalKey, directionOrdinal + 1);

      if (pairCount > 1) {
        handles = getSeparatedHandleKeys(sourcePos, targetPos, directionSide);
      }

      const offsetBase = 30;
      const offsetStep = 10;
      const edgeOffset = pairCount > 1 ? directionSide * (offsetBase + directionOrdinal * offsetStep) : 0;
      const autoSourceHandle = `${handles.source}-source`;
      const autoTargetHandle = `${handles.target}-target`;
      const primarySides = getPrimarySidesByGeometry(sourcePos, targetPos);
      const preferredSourceSide = preferredHandles?.sourceHandle ? getHandleSide(preferredHandles.sourceHandle.replace(/-source$/, '')) : null;
      const preferredTargetSide = preferredHandles?.targetHandle ? getHandleSide(preferredHandles.targetHandle.replace(/-target$/, '')) : null;
      const canUsePreferredHandles =
        Boolean(preferredSourceSide && preferredTargetSide) &&
        preferredSourceSide === primarySides.sourceSide &&
        preferredTargetSide === primarySides.targetSide &&
        isHandleSideValidForDirection(preferredSourceSide as 'top' | 'right' | 'bottom' | 'left', 'source', sourcePos, targetPos) &&
        isHandleSideValidForDirection(preferredTargetSide as 'top' | 'right' | 'bottom' | 'left', 'target', sourcePos, targetPos);
      const sourceSide = canUsePreferredHandles
        ? getHandleSide((preferredHandles?.sourceHandle || autoSourceHandle).replace(/-source$/, ''))
        : primarySides.sourceSide;
      const targetSide = canUsePreferredHandles
        ? getHandleSide((preferredHandles?.targetHandle || autoTargetHandle).replace(/-target$/, ''))
        : primarySides.targetSide;

      return {
        transition,
        edgeId,
        edgeOffset,
        isSelected,
        sourceSide,
        targetSide,
      };
    });

    const nodeSideTotals = new Map<string, number>();
    edgeBlueprints.forEach(blueprint => {
      const sourceKey = `${blueprint.transition.fromStatusId}::${blueprint.sourceSide}`;
      const targetKey = `${blueprint.transition.toStatusId}::${blueprint.targetSide}`;
      nodeSideTotals.set(sourceKey, (nodeSideTotals.get(sourceKey) || 0) + 1);
      nodeSideTotals.set(targetKey, (nodeSideTotals.get(targetKey) || 0) + 1);
    });

    const nodeSideCursor = new Map<string, number>();

    const nextEdges: Edge<WorkflowCanvasEdgeData>[] = edgeBlueprints.map(blueprint => {
      const sourceKey = `${blueprint.transition.fromStatusId}::${blueprint.sourceSide}`;
      const targetKey = `${blueprint.transition.toStatusId}::${blueprint.targetSide}`;
      const sourceTotal = nodeSideTotals.get(sourceKey) || 1;
      const targetTotal = nodeSideTotals.get(targetKey) || 1;

      const sourceIndex = nodeSideCursor.get(sourceKey) || 0;
      const targetIndex = nodeSideCursor.get(targetKey) || 0;
      nodeSideCursor.set(sourceKey, sourceIndex + 1);
      nodeSideCursor.set(targetKey, targetIndex + 1);

      const resolvedSourceSide = getDiversifiedSide(blueprint.sourceSide, sourceIndex, sourceTotal);
      const resolvedTargetSide = getDiversifiedSide(blueprint.targetSide, targetIndex, targetTotal);
      const sourceHandle = `${pickLaneHandleKey(resolvedSourceSide, sourceIndex, sourceTotal)}-source`;
      const targetHandle = `${pickLaneHandleKey(resolvedTargetSide, targetIndex, targetTotal)}-target`;
      // Avoid per-node lane curvature at path level because it can create
      // a reversed terminal segment near target (arrow appears flipped).
      // Keep only pair-level offset separation.
      const resolvedEdgeOffset = blueprint.edgeOffset;

      return {
        id: blueprint.edgeId,
        source: blueprint.transition.fromStatusId,
        target: blueprint.transition.toStatusId,
        sourceHandle,
        targetHandle,
        type: 'workflowEdge',
        animated: false,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 16,
          height: 16,
          color: '#6b7280',
        },
        data: {
          fromStatusId: blueprint.transition.fromStatusId,
          toStatusId: blueprint.transition.toStatusId,
          isSelected: blueprint.isSelected,
          edgeOffset: resolvedEdgeOffset,
          onSelectEdge: setSelectedEdgeId,
          onDeleteTransition: (fromStatusId: string, toStatusId: string) => {
            onDeleteTransition(fromStatusId, toStatusId);
            setSelectedEdgeId(null);
          },
        },
        reconnectable: true,
      };
    });

    setNodes(nextNodes);
    setEdges(nextEdges);
  }, [onDeleteTransition, preferredHandleMap, selectedEdgeId, setEdges, setNodes, statuses, transitions]);

  useEffect(() => {
    if (nodes.length === 0) return;
    reactFlow.fitView({
      duration: 300,
      maxZoom: 1.15,
      minZoom: 0.4,
      padding: 0.2,
    });
  }, [nodes.length, reactFlow]);

  const handleReconnect = (_oldEdge: Edge, newConnection: Connection) => {
    if (!_oldEdge.source || !_oldEdge.target || !newConnection.target) return;
    if (newConnection.source && newConnection.source !== _oldEdge.source) return;
    if (newConnection.target === _oldEdge.target) return;
    if (!statusById.has(newConnection.target)) return;

    const newEdgeKey = `${_oldEdge.source}-${newConnection.target}`;
    const oldEdgeKey = `${_oldEdge.source}-${_oldEdge.target}`;
    setPreferredHandleMap(prev => {
      const next = { ...prev };
      delete next[oldEdgeKey];
      if (newConnection.sourceHandle && newConnection.targetHandle) {
        next[newEdgeKey] = {
          sourceHandle: newConnection.sourceHandle,
          targetHandle: newConnection.targetHandle,
        };
      }
      return next;
    });

    onMoveTransition(_oldEdge.source, _oldEdge.target, newConnection.target);
    setEdges(current => reconnectEdge(_oldEdge, newConnection, current));
    setSelectedEdgeId(null);
  };

  const handleConnect = (connection: Connection) => {
    if (!connection.source || !connection.target) return;
    if (connection.source === connection.target) return;
    if (!statusById.has(connection.source) || !statusById.has(connection.target)) return;

    if (connection.sourceHandle && connection.targetHandle) {
      const key = `${connection.source}-${connection.target}`;
      setPreferredHandleMap(prev => ({
        ...prev,
        [key]: {
          sourceHandle: connection.sourceHandle as string,
          targetHandle: connection.targetHandle as string,
        },
      }));
    }

    didCreateConnectionRef.current = true;
    setSelectedEdgeId(null);
    onCreateTransition(connection.source, connection.target);
  };

  const getClientPoint = (event: MouseEvent | TouchEvent) => {
    if ('touches' in event && event.touches.length > 0) {
      return { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }
    if ('changedTouches' in event && event.changedTouches.length > 0) {
      return { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY };
    }
    if ('clientX' in event) {
      return { x: event.clientX, y: event.clientY };
    }
    return null;
  };

  const handleConnectEnd = (event: MouseEvent | TouchEvent) => {
    setIsConnecting(false);

    // If React Flow already created the connection via handles, do nothing.
    if (didCreateConnectionRef.current) {
      didCreateConnectionRef.current = false;
      connectingSourceRef.current = null;
      return;
    }

    const sourceId = connectingSourceRef.current;
    const point = getClientPoint(event);
    connectingSourceRef.current = null;
    if (!sourceId || !point) return;

    // Fallback: allow dropping anywhere on a node card, not just a tiny handle.
    const flowPoint = reactFlow.screenToFlowPosition({ x: point.x, y: point.y });
    const tolerance = 14;
    const candidateNodes = nodes
      .filter(node => node.id !== sourceId)
      .map(node => {
        const nodeWidth = Number(node.data?.nodeWidth || NODE_WIDTH);
        const nodeHeight = Number(node.data?.nodeHeight || NODE_HEIGHT);
        const inside =
          flowPoint.x >= node.position.x - tolerance &&
          flowPoint.x <= node.position.x + nodeWidth + tolerance &&
          flowPoint.y >= node.position.y - tolerance &&
          flowPoint.y <= node.position.y + nodeHeight + tolerance;
        const centerX = node.position.x + nodeWidth / 2;
        const centerY = node.position.y + nodeHeight / 2;
        const distance = Math.hypot(flowPoint.x - centerX, flowPoint.y - centerY);
        return { node, inside, distance };
      })
      .filter(item => item.inside)
      .sort((a, b) => a.distance - b.distance);

    const targetNode = candidateNodes[0]?.node;

    if (!targetNode || !statusById.has(targetNode.id)) return;
    setSelectedEdgeId(null);
    onCreateTransition(sourceId, targetNode.id);
  };

  return (
    <Box
      className={isConnecting ? 'workflow-canvas connecting' : 'workflow-canvas'}
      sx={{
        height: '70vh',
        minHeight: 520,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
        backgroundColor: 'background.default',
        '& .react-flow__node-workflowStatus': {
          borderRadius: '12px',
        },
        '& .react-flow__edge-path': {
          strokeLinecap: 'round',
        },
        '& .workflow-handle': {
          borderRadius: '50%',
          border: '2px solid #1976d2',
          backgroundColor: '#fff',
          opacity: 0,
          transition: 'opacity 0.15s ease',
        },
        '& .workflow-handle-source': {
          pointerEvents: 'all',
          zIndex: 7,
        },
        '& .workflow-handle-target': {
          pointerEvents: 'all',
          zIndex: 6,
        },
        '&.connecting .workflow-handle-source': {
          pointerEvents: 'none',
          zIndex: 5,
        },
        '& .workflow-node:hover .workflow-handle': {
          opacity: 1,
        },
        '&.connecting .workflow-handle-target': {
          opacity: 1,
          borderColor: '#1d4ed8',
          boxShadow: '0 0 0 3px rgba(29, 78, 216, 0.15)',
        },
      }}
    >
      <ReactFlow<Node<WorkflowNodeData>, Edge>
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        onPaneClick={() => setSelectedEdgeId(null)}
        onConnectStart={(_event, params) => {
          setIsConnecting(true);
          didCreateConnectionRef.current = false;
          connectingSourceRef.current = params.nodeId || null;
        }}
        onConnectEnd={handleConnectEnd}
        onReconnect={handleReconnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
        fitView={true}
        minZoom={0.35}
        maxZoom={1.6}
        connectionRadius={36}
        edgesReconnectable={true}
        defaultEdgeOptions={{
          type: 'smoothstep',
          style: { stroke: '#6b7280', strokeWidth: 1.75 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 16,
            height: 16,
            color: '#6b7280',
          },
          reconnectable: true,
        }}
        connectionLineType={ConnectionLineType.SmoothStep}
        proOptions={{ hideAttribution: true }}
      >
        <MiniMap pannable zoomable />
        <Controls position='bottom-right' showInteractive={false} />
        <Background gap={18} size={1} color='#E6E8F0' />
      </ReactFlow>
    </Box>
  );
};

export const TransitionFlowView = ({
  statuses,
  transitions,
  onMoveTransition,
  onCreateTransition,
  onOpenAddTransitionDrawer,
  onDeleteTransition,
}: TransitionFlowViewProps) => {
  return (
    <Stack spacing={2}>
      <Stack direction='row' justifyContent='flex-end' alignItems='center'>
        <Button variant='contained' onClick={onOpenAddTransitionDrawer}>
          Add Transition
        </Button>
      </Stack>

      {statuses.length === 0 ? (
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            minHeight: 280,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'background.default',
          }}
        >
          <Typography variant='body2' color='text.secondary'>
            No transition cards to show. Add transitions to start building the flow.
          </Typography>
        </Box>
      ) : (
        <ReactFlowProvider>
          <TransitionFlowCanvas
            statuses={statuses}
            transitions={transitions}
            onMoveTransition={onMoveTransition}
            onCreateTransition={onCreateTransition}
            onDeleteTransition={onDeleteTransition}
          />
        </ReactFlowProvider>
      )}
    </Stack>
  );
};
