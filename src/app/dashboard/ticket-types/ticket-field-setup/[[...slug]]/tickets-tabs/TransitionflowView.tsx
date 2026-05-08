'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash, faUsers } from '@fortawesome/pro-regular-svg-icons';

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
type AnchorSide = 'top' | 'right' | 'bottom' | 'left';

interface TransitionFlowViewProps {
  statuses: WorkflowStatusNode[];
  transitions: WorkflowTransitionEdge[];
  onMoveTransition: (fromStatusId: string, oldToStatusId: string, newToStatusId: string) => void;
  onOpenAddTransitionDrawer: () => void;
  onDeleteStatusCard: (statusId: string) => void;
}

const NODE_WIDTH = 350;
const NODE_HEIGHT = 68;
const HORIZONTAL_GAP = 60;
const VERTICAL_GAP = 60;
const GRAPH_PADDING = 80;

const getAnchorPoint = (position: { x: number; y: number }, side: AnchorSide) => {
  switch (side) {
    case 'top':
      return { x: position.x + NODE_WIDTH / 2, y: position.y };
    case 'right':
      return { x: position.x + NODE_WIDTH, y: position.y + NODE_HEIGHT / 2 };
    case 'bottom':
      return { x: position.x + NODE_WIDTH / 2, y: position.y + NODE_HEIGHT };
    case 'left':
    default:
      return { x: position.x, y: position.y + NODE_HEIGHT / 2 };
  }
};

const getDistributedAnchorPoint = (
  position: { x: number; y: number },
  side: AnchorSide,
  index: number,
  total: number
) => {
  if (side === 'top' || side === 'bottom') {
    const y = side === 'top' ? position.y : position.y + NODE_HEIGHT;
    if (total <= 1) return { x: position.x + NODE_WIDTH / 2, y };
    const minX = position.x + 26;
    const maxX = position.x + NODE_WIDTH - 26;
    const step = (maxX - minX) / (total - 1);
    return { x: minX + step * index, y };
  }

  const x = side === 'left' ? position.x : position.x + NODE_WIDTH;
  if (total <= 1) return { x, y: position.y + NODE_HEIGHT / 2 };
  // Keep anchors on the card edge so points always look connected.
  const minY = position.y + 8;
  const maxY = position.y + NODE_HEIGHT - 8;
  const step = (maxY - minY) / (total - 1);
  return { x, y: minY + step * index };
};

const getBestAnchorSides = (fromPosition: { x: number; y: number }, toPosition: { x: number; y: number }) => {
  const fromCenterX = fromPosition.x + NODE_WIDTH / 2;
  const fromCenterY = fromPosition.y + NODE_HEIGHT / 2;
  const toCenterX = toPosition.x + NODE_WIDTH / 2;
  const toCenterY = toPosition.y + NODE_HEIGHT / 2;
  const dx = toCenterX - fromCenterX;
  const dy = toCenterY - fromCenterY;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? ({ fromSide: 'right', toSide: 'left' } as const) : ({ fromSide: 'left', toSide: 'right' } as const);
  }

  return dy >= 0 ? ({ fromSide: 'bottom', toSide: 'top' } as const) : ({ fromSide: 'top', toSide: 'bottom' } as const);
};

const isClosedToRoutePlanningPending = (fromName: string, toName: string) =>
  fromName.trim().toLowerCase() === 'closed' && toName.trim().toLowerCase() === 'route planning pending';

const buildOrthogonalPath = (x1: number, y1: number, x2: number, y2: number, fromSide: AnchorSide, toSide: AnchorSide) => {
  const exit = 18;
  const entry = 18;

  let sx = x1;
  let sy = y1;
  let tx = x2;
  let ty = y2;

  if (fromSide === 'left') sx -= exit;
  if (fromSide === 'right') sx += exit;
  if (fromSide === 'top') sy -= exit;
  if (fromSide === 'bottom') sy += exit;

  if (toSide === 'left') tx -= entry;
  if (toSide === 'right') tx += entry;
  if (toSide === 'top') ty -= entry;
  if (toSide === 'bottom') ty += entry;

  // Prefer horizontal trunk when left/right oriented, vertical trunk otherwise.
  if (fromSide === 'left' || fromSide === 'right') {
    const midX = (sx + tx) / 2;
    return `M ${x1} ${y1} L ${sx} ${sy} L ${midX} ${sy} L ${midX} ${ty} L ${tx} ${ty} L ${x2} ${y2}`;
  }

  const midY = (sy + ty) / 2;
  return `M ${x1} ${y1} L ${sx} ${sy} L ${sx} ${midY} L ${tx} ${midY} L ${tx} ${ty} L ${x2} ${y2}`;
};

export const TransitionFlowView = ({ statuses, transitions, onMoveTransition, onOpenAddTransitionDrawer, onDeleteStatusCard }: TransitionFlowViewProps) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
  const [draggingNode, setDraggingNode] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [draggingEdge, setDraggingEdge] = useState<{ fromStatusId: string; toStatusId: string } | null>(null);
  const [dragPoint, setDragPoint] = useState<{ x: number; y: number } | null>(null);
  const graphSize = useMemo(() => {
    const points = Object.values(positions);
    if (points.length === 0) {
      return { width: 1200, height: 560 };
    }

    const maxX = Math.max(...points.map(point => point.x + NODE_WIDTH)) + GRAPH_PADDING;
    const maxY = Math.max(...points.map(point => point.y + NODE_HEIGHT)) + GRAPH_PADDING;

    return {
      width: Math.max(1200, maxX),
      height: Math.max(560, maxY),
    };
  }, [positions]);

  useEffect(() => {
    setPositions(prev => {
      const next = { ...prev };
      const columns = Math.max(1, Math.ceil(Math.sqrt(statuses.length || 1)));

      statuses.forEach((status, index) => {
        if (next[status.id]) return;
        const col = index % columns;
        const row = Math.floor(index / columns);
        next[status.id] = {
          x: 56 + col * (NODE_WIDTH + HORIZONTAL_GAP),
          y: 56 + row * (NODE_HEIGHT + VERTICAL_GAP),
        };
      });

      Object.keys(next).forEach(statusId => {
        if (!statuses.some(status => status.id === statusId)) {
          delete next[statusId];
        }
      });

      return next;
    });
  }, [statuses]);

  useEffect(() => {
    const handlePointerMove = (event: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();

      if (draggingNode) {
        const maxX = Math.max(0, rect.width - NODE_WIDTH);
        const maxY = Math.max(0, rect.height - NODE_HEIGHT);
        const nextX = Math.min(Math.max(0, event.clientX - rect.left - draggingNode.dx), maxX);
        const nextY = Math.min(Math.max(0, event.clientY - rect.top - draggingNode.dy), maxY);

        setPositions(prev => ({
          ...prev,
          [draggingNode.id]: { x: nextX, y: nextY },
        }));
      }

      if (draggingEdge) {
        setDragPoint({ x: event.clientX - rect.left, y: event.clientY - rect.top });
      }
    };

    const handlePointerUp = () => {
      if (draggingEdge && dragPoint) {
        const nearestStatus = statuses
          .map(status => {
            const position = positions[status.id];
            if (!position) return null;
            const centerX = position.x + NODE_WIDTH / 2;
            const centerY = position.y + NODE_HEIGHT / 2;
            const distance = Math.hypot(centerX - dragPoint.x, centerY - dragPoint.y);
            return {
              id: status.id,
              distance,
            };
          })
          .filter(Boolean)
          .sort((a, b) => (a?.distance || 0) - (b?.distance || 0))[0];

        if (
          nearestStatus?.id &&
          nearestStatus.id !== draggingEdge.fromStatusId &&
          nearestStatus.id !== draggingEdge.toStatusId &&
          nearestStatus.distance < 120
        ) {
          onMoveTransition(draggingEdge.fromStatusId, draggingEdge.toStatusId, nearestStatus.id);
        }
      }

      setDraggingNode(null);
      setDraggingEdge(null);
      setDragPoint(null);
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
    };
  }, [dragPoint, draggingEdge, draggingNode, onMoveTransition, positions, statuses]);

  const transitionLines = useMemo(() => {
    const baseEdges = transitions
      .map((edge, index) => {
        const fromPosition = positions[edge.fromStatusId];
        const toPosition = positions[edge.toStatusId];
        if (!fromPosition || !toPosition) return null;
        const fromStatus = statuses.find(status => status.id === edge.fromStatusId);
        const toStatus = statuses.find(status => status.id === edge.toStatusId);

        if (fromStatus && toStatus && isClosedToRoutePlanningPending(fromStatus.statusName, toStatus.statusName)) {
          const startX = fromPosition.x + 18;
          const startY = fromPosition.y;
          const targetX = toPosition.x + NODE_WIDTH - 18;
          const targetY = toPosition.y + NODE_HEIGHT;
          const firstUpY = startY - 42;
          const belowTargetY = targetY + 8;
          const path = `M ${startX} ${startY} L ${startX} ${firstUpY} L ${targetX} ${firstUpY} L ${targetX} ${belowTargetY} L ${targetX} ${targetY}`;

          return {
            ...edge,
            index,
            fromSide: 'top' as AnchorSide,
            toSide: 'bottom' as AnchorSide,
            x1: startX,
            y1: startY,
            x2: targetX,
            y2: targetY,
            path,
            customPath: true,
          };
        }

        const { fromSide, toSide } = getBestAnchorSides(fromPosition, toPosition);
        return {
          ...edge,
          index,
          fromSide,
          toSide,
          customPath: false,
        };
      })
      .filter(Boolean) as Array<
      WorkflowTransitionEdge & {
        index: number;
        fromSide: AnchorSide;
        toSide: AnchorSide;
        customPath: boolean;
        x1?: number;
        y1?: number;
        x2?: number;
        y2?: number;
        path?: string;
      }
    >;

    // De-conflict crowded incoming anchors on the same side of a target node.
    // If multiple edges hit the target from "left", keep one on left and
    // move others to top/bottom based on source vertical position.
    const incomingByTarget = new Map<string, typeof baseEdges>();
    baseEdges.forEach(edge => {
      if (edge.customPath) return;
      const list = incomingByTarget.get(edge.toStatusId) || [];
      list.push(edge);
      incomingByTarget.set(edge.toStatusId, list);
    });

    incomingByTarget.forEach(edges => {
      const leftIncoming = edges.filter(edge => edge.toSide === 'left');
      if (leftIncoming.length <= 1) return;

      const targetPos = positions[leftIncoming[0].toStatusId];
      if (!targetPos) return;
      const targetCenterY = targetPos.y + NODE_HEIGHT / 2;

      // Keep the edge closest to target center on the left side.
      const sortedByCenterDistance = [...leftIncoming].sort((a, b) => {
        const aFrom = positions[a.fromStatusId];
        const bFrom = positions[b.fromStatusId];
        const aDistance = Math.abs((aFrom?.y ?? targetCenterY) + NODE_HEIGHT / 2 - targetCenterY);
        const bDistance = Math.abs((bFrom?.y ?? targetCenterY) + NODE_HEIGHT / 2 - targetCenterY);
        return aDistance - bDistance;
      });

      const keepLeftEdge = sortedByCenterDistance[0];

      leftIncoming.forEach(edge => {
        if (edge.index === keepLeftEdge.index) return;
        const sourcePos = positions[edge.fromStatusId];
        const sourceCenterY = (sourcePos?.y ?? targetCenterY) + NODE_HEIGHT / 2;
        edge.toSide = sourceCenterY >= targetCenterY ? 'bottom' : 'top';
      });
    });

    const sideAttachmentMap = new Map<string, string[]>();
    baseEdges.forEach(edge => {
      if (edge.customPath) return;
      const fromKey = `${edge.fromStatusId}:${edge.fromSide}`;
      const toKey = `${edge.toStatusId}:${edge.toSide}`;
      sideAttachmentMap.set(fromKey, [...(sideAttachmentMap.get(fromKey) || []), `${edge.index}:from`]);
      sideAttachmentMap.set(toKey, [...(sideAttachmentMap.get(toKey) || []), `${edge.index}:to`]);
    });

    const endpointSlotMap = new Map<string, { index: number; total: number }>();
    sideAttachmentMap.forEach(tokens => {
      tokens.forEach((token, tokenIndex) => {
        endpointSlotMap.set(token, { index: tokenIndex, total: tokens.length });
      });
    });

    return baseEdges.map(edge => {
      if (edge.customPath) {
        return edge as WorkflowTransitionEdge & { fromSide: AnchorSide; toSide: AnchorSide; x1: number; y1: number; x2: number; y2: number; path: string };
      }

      const fromPosition = positions[edge.fromStatusId];
      const toPosition = positions[edge.toStatusId];
      const fromSlot = endpointSlotMap.get(`${edge.index}:from`) || { index: 0, total: 1 };
      const toSlot = endpointSlotMap.get(`${edge.index}:to`) || { index: 0, total: 1 };
      const fromAnchor = getDistributedAnchorPoint(fromPosition, edge.fromSide, fromSlot.index, fromSlot.total);
      const toAnchor = getDistributedAnchorPoint(toPosition, edge.toSide, toSlot.index, toSlot.total);

      return {
        ...edge,
        x1: fromAnchor.x,
        y1: fromAnchor.y,
        x2: toAnchor.x,
        y2: toAnchor.y,
        path: buildOrthogonalPath(fromAnchor.x, fromAnchor.y, toAnchor.x, toAnchor.y, edge.fromSide, edge.toSide),
      };
    }) as Array<WorkflowTransitionEdge & { fromSide: AnchorSide; toSide: AnchorSide; x1: number; y1: number; x2: number; y2: number; path: string }>;
  }, [positions, statuses, transitions]);

  return (
    <Stack spacing={2} sx={{ pt: 1 }}>
      <Stack direction='row' justifyContent='space-between' alignItems='center'>
        <Typography variant='body2' color='text.secondary'>
          Drag transition boxes to reposition. Drag arrow endpoints onto another status to update flow.
        </Typography>
        <Button variant='contained' onClick={onOpenAddTransitionDrawer}>
          Add Transition
        </Button>
      </Stack>

      <Box
        ref={canvasRef}
        sx={{
          position: 'relative',
          width: graphSize.width,
          minWidth: '100%',
          minHeight: graphSize.height,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          backgroundColor: 'background.default',
          overflow: 'auto',
        }}
      >
        {statuses.length === 0 && (
          <Stack alignItems='center' justifyContent='center' sx={{ minHeight: 280 }}>
            <Typography variant='body2' color='text.secondary'>
              No transition cards to show. Add transitions to start building the flow.
            </Typography>
          </Stack>
        )}

        <svg width={graphSize.width} height={graphSize.height} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} preserveAspectRatio='none'>
          <defs>
            <marker id='transition-arrow' markerWidth='8' markerHeight='8' refX='7' refY='4' orient='auto'>
              <path d='M0,0 L8,4 L0,8 Z' fill='#6b7280' />
            </marker>
          </defs>

          {transitionLines.map(line => (
            <path
              key={`${line.fromStatusId}-${line.toStatusId}`}
              d={line.path}
              stroke='#6b7280'
              strokeWidth='1.5'
              markerEnd='url(#transition-arrow)'
              fill='none'
            />
          ))}

          {draggingEdge &&
            dragPoint &&
            (() => {
              const fromPosition = positions[draggingEdge.fromStatusId];
              const toPosition = positions[draggingEdge.toStatusId];
              if (!fromPosition || !toPosition) return null;
              const { fromSide } = getBestAnchorSides(fromPosition, toPosition);
              const fromAnchor = getAnchorPoint(fromPosition, fromSide);
              return (
                <line
                  x1={fromAnchor.x}
                  y1={fromAnchor.y}
                  x2={dragPoint.x}
                  y2={dragPoint.y}
                  stroke='#1976d2'
                  strokeWidth='2'
                  markerEnd='url(#transition-arrow)'
                  strokeDasharray='6 4'
                />
              );
            })()}
        </svg>

        {transitionLines.map(line => (
          <Box
            key={`${line.fromStatusId}-${line.toStatusId}-handle`}
            onMouseDown={event => {
              event.preventDefault();
              setDraggingEdge({ fromStatusId: line.fromStatusId, toStatusId: line.toStatusId });
              const canvas = canvasRef.current;
              if (!canvas) return;
              const rect = canvas.getBoundingClientRect();
              setDragPoint({ x: event.clientX - rect.left, y: event.clientY - rect.top });
            }}
            sx={{
              position: 'absolute',
              left: line.x2 - 6,
              top: line.y2 - 6,
              width: 12,
              height: 12,
              borderRadius: '50%',
              border: '2px solid',
              borderColor: 'primary.main',
              backgroundColor: 'background.paper',
              cursor: 'grab',
              zIndex: 3,
            }}
          />
        ))}

        {statuses.map(status => {
          const position = positions[status.id];
          if (!position) return null;
          return (
            <Box
              key={status.id}
              onMouseDown={event => {
                const rect = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
                setDraggingNode({
                  id: status.id,
                  dx: event.clientX - rect.left,
                  dy: event.clientY - rect.top,
                });
              }}
              sx={{
                position: 'absolute',
                left: position.x,
                top: position.y,
                width: NODE_WIDTH,
                height: NODE_HEIGHT,
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                backgroundColor: 'background.paper',
                boxShadow: 1,
                display: 'flex',
                alignItems: 'center',
                px: 1.5,
                gap: 1,
                cursor: 'move',
                userSelect: 'none',
              }}
            >
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  flexShrink: 0,
                  backgroundColor: status.color || '#9E9E9E',
                }}
              />
              <Tooltip title={status.statusName}>
                <Typography
                  variant='body2'
                  sx={{
                    fontWeight: 600,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    pr: 3,
                  }}
                >
                  {status.statusName}
                </Typography>
              </Tooltip>
              <Stack direction='row' spacing={0.75} alignItems='center' sx={{ ml: 'auto', pr: 3 }}>
                {Boolean(status.roleNames?.length) && (
                  <Tooltip title={status.roleNames?.join(', ') || ''} placement='top'>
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
                {status.hasMandatoryFields && (
                  <Tooltip title='Mandatory fields Checked' placement='top'>
                    <Typography component='span' sx={{ color: 'error.main', fontWeight: 700, marginTop: '4px !important' }}>
                      *
                    </Typography>
                  </Tooltip>
                )}
              </Stack>
              <Tooltip title='Delete card'>
                <IconButton
                  size='small'
                  onMouseDown={event => {
                    event.stopPropagation();
                  }}
                  onClick={event => {
                    event.stopPropagation();
                    onDeleteStatusCard(status.id);
                  }}
                  sx={{
                    position: 'absolute',
                    right: 6,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'text.secondary',
                    '&:hover': {
                      color: 'error.main',
                    },
                  }}
                >
                  <SvgIcon sx={{ fontSize: 14 }}>
                    <FontAwesomeIcon icon={faTrash} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>
            </Box>
          );
        })}
      </Box>
    </Stack>
  );
};
