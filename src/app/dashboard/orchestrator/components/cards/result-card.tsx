'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Button,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTag,
  faUser,
  faClock,
} from '@fortawesome/pro-regular-svg-icons';
import type { ResultCardEventData } from '../../types/orchestrator';
import { useDomainConfig } from '../../domains/context';
import { fluid } from '@/lib/utils/fluid';

/** Props for the entity result card showing a list of matched records (tickets, assets, etc.). */
interface ResultCardProps {
  /** Payload from the SSE `result_card` event containing entities and metadata. */
  resultCard: ResultCardEventData;
  /** MUI theme instance for palette access. */
  theme: Theme;
}

const INITIAL_SHOW = 10;

const ResultCard: React.FC<ResultCardProps> = ({ resultCard, theme }) => {
  const { label, total, entities } = resultCard;
  const { resultCard: config } = useDomainConfig();
  const { fieldMapping, priorityColors, statusColors } = config;
  const [expanded, setExpanded] = useState(false);
  const visibleEntities = expanded ? entities : entities.slice(0, INITIAL_SHOW);
  const hasMore = entities.length > INITIAL_SHOW && !expanded;

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        overflow: 'hidden',
        background: theme.palette.background.paper,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 600,
            color: theme.palette.text.secondary,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
          }}
        >
          {total} results &middot; {label}
        </Typography>
      </Box>

      {visibleEntities.map((entity, i) => {
        const entityId = String(entity[fieldMapping.idKey] ?? entity[fieldMapping.fallbackIdKey] ?? entity.id);
        const title = String(entity[fieldMapping.titleKey] ?? '');
        const priority = fieldMapping.priorityKey ? String(entity[fieldMapping.priorityKey] ?? '') : '';
        const status = String(entity[fieldMapping.statusKey] ?? '');
        const typeName = fieldMapping.typeKey ? String(entity[fieldMapping.typeKey] ?? '') : '';
        const creator = fieldMapping.creatorKey ? String(entity[fieldMapping.creatorKey] ?? '') : '';
        const timestamp = String(entity[fieldMapping.timestampKey] ?? '');

        const priorityPalette = priorityColors[priority.toLowerCase()] || 'default';
        const statusPalette = statusColors[status.toLowerCase()] || 'default';

        return (
          <Box
            key={entityId}
            sx={{
              px: 2,
              py: 1.5,
              borderBottom:
                i < visibleEntities.length - 1 || hasMore
                  ? `1px solid ${theme.palette.divider}`
                  : 'none',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 0.75,
                gap: 1,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.primary.main,
                    fontSize: fluid.font(13, 14),
                    flexShrink: 0,
                  }}
                >
                  {entityId}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    fontSize: fluid.font(13, 14),
                    color: theme.palette.text.primary,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {title}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 0.75, flexShrink: 0 }}>
                {priority && (
                  <Chip
                    size="small"
                    label={priority}
                    color={priorityPalette}
                    variant="outlined"
                    sx={{ height: 22, fontSize: 12, fontWeight: 600 }}
                  />
                )}
                {status && (
                  <Chip
                    size="small"
                    label={status}
                    color={statusPalette}
                    variant="outlined"
                    sx={{ height: 22, fontSize: 12, fontWeight: 600 }}
                  />
                )}
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                gap: 2.5,
                fontSize: fluid.font(13, 14),
                color: theme.palette.text.secondary,
                flexWrap: 'wrap',
              }}
            >
              {typeName && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FontAwesomeIcon icon={faTag} style={{ fontSize: 10 }} />
                  {typeName}
                </Box>
              )}
              {creator && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FontAwesomeIcon icon={faUser} style={{ fontSize: 10 }} />
                  {creator}
                </Box>
              )}
              {timestamp && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FontAwesomeIcon icon={faClock} style={{ fontSize: 10 }} />
                  {timestamp}
                </Box>
              )}
            </Box>
          </Box>
        );
      })}

      {hasMore && (
        <Box
          sx={{
            px: 2,
            py: 1,
            textAlign: 'center',
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Button
            size="small"
            onClick={() => setExpanded(true)}
            sx={{
              textTransform: 'none',
              fontSize: fluid.font(13, 14),
              fontWeight: 600,
              color: theme.palette.primary.main,
              '&:hover': { background: alpha(theme.palette.primary.main, 0.06) },
            }}
          >
            Show all {total} results
          </Button>
        </Box>
      )}

      {/* Footer */}
      <Box
        sx={{
          px: 2,
          py: 1,
          borderTop: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          gap: 1,
        }}
      >
        <Button
          size="small"
          variant="outlined"
          disabled
          sx={{
            textTransform: 'none',
            fontSize: fluid.font(13, 14),
            borderRadius: 1,
            borderColor: theme.palette.divider,
            color: theme.palette.text.secondary,
            px: 1.5,
            py: 0.25,
            minHeight: 0,
          }}
        >
          Export CSV
        </Button>
        <Button
          size="small"
          variant="outlined"
          disabled
          sx={{
            textTransform: 'none',
            fontSize: fluid.font(13, 14),
            borderRadius: 1,
            borderColor: theme.palette.divider,
            color: theme.palette.text.secondary,
            px: 1.5,
            py: 0.25,
            minHeight: 0,
          }}
        >
          Show on map
        </Button>
      </Box>
    </Box>
  );
};

export default React.memo(ResultCard);
