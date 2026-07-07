import React, { ElementRef, useRef, useState } from 'react';
import { alpha, type Theme } from '@mui/material';
import { Box, Stack, styled } from '@mui/system';
// MUI X Premium - Commented out due to expired license
// import { DataGridPremium } from '@mui/x-data-grid-premium';
import { DataGrid } from '@mui/x-data-grid';
import { Typography, Button, Skeleton } from '@mui/material';
import NextLink from 'next/link';
import { DataGridPremium } from '@mui/x-data-grid-premium';
import {
  mergeExecutiveDataGridClasses,
  mergeExecutiveDataGridSlotProps,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';

export function getHeroGradient(theme: Theme): string {
  return [
    `radial-gradient(ellipse at 10% 40%, ${alpha(theme.palette.primary.main, 0.10)}, transparent 55%)`,
    `radial-gradient(ellipse at 90% 30%, ${alpha('#a855f7', 0.08)}, transparent 55%)`,
    `radial-gradient(ellipse at 60% 90%, ${alpha('#ec4899', 0.06)}, transparent 45%)`,
    theme.palette.background.default,
  ].join(', ');
}

/**
 * Module: Reusable Functions
 * Shared utility functions, styled components, and empty-state overlay
 * components consumed across the application's data grids and UI surfaces.
 */

// ── Color Utilities ───────────────────────────────────────────────

/**
 * Converts a hex color code to an RGBA string.
 *
 * @param hexCode - Hex color (e.g., `#fff` or `#ffffff`)
 * @param opacity - Opacity value; accepts 0-1 (fractional) or 2-100 (percentage)
 * @returns CSS `rgba(...)` string
 */
export const convertHexToRGBA = (hexCode: string, opacity = 1) => {
  let hex = hexCode.replace('#', '');

  // Expand shorthand hex (e.g., #abc → #aabbcc)
  if (hex.length === 3) {
    hex = `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Normalize percentage-based opacity (2-100) to 0-1 range
  if (opacity > 1 && opacity <= 100) {
    opacity = opacity / 100;
  }

  return `rgba(${r},${g},${b},${opacity})`;
};

// ── Styled Components ─────────────────────────────────────────────

/**
 * Themed DataGridPremium with custom row styling for inactive records.
 * Rows with the `super-app-theme--Inactive` class get reduced opacity on
 * text, links, severity pills, and generic containers.
 */
// MUI X Premium - Commented out due to expired license
// export const StyledDataGrid = styled(DataGridPremium)(({ theme }) => ({
const BaseStyledDataGrid = styled(DataGridPremium)(({ theme }) => ({
  '& .super-app-theme--Inactive': {
    color: convertHexToRGBA(theme.palette.neutral['900'], 0.4),
    '& a': {
      color: convertHexToRGBA(theme.palette.neutral['900'], 0.4),
      '&:hover': {
        textDecoration: 'none',
      },
    },
    '& .SeverityPill': {
      color: convertHexToRGBA(theme.palette.neutral['900'], 0.4),
      backgroundColor: convertHexToRGBA(theme.palette.neutral['900'], 0.1),
    },
    '& .MuiBox-root': {
      color: convertHexToRGBA(theme.palette.neutral['900'], 0.4),
    },
  },
})) as any; // Cast needed — MUI styled() generic doesn't fully match DataGridPremium props

export const StyledDataGrid = React.forwardRef<any, any>(function StyledDataGrid(props, ref) {
  const mergedClasses = mergeExecutiveDataGridClasses(props?.classes);
  const mergedSlotProps = mergeExecutiveDataGridSlotProps((props?.slotProps ?? {}) as Record<string, unknown>);

  return (
    <BaseStyledDataGrid
      {...props}
      ref={ref}
      classes={mergedClasses}
      slotProps={mergedSlotProps}
    />
  );
});

/** Centered flex container for empty-state overlays. Theme-aware fill colors mimic Ant Design's empty illustration. */
export const StyledGridOverlay = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  backgroundColor: theme.palette.mode === 'dark' ? theme.palette.neutral[800] : theme.palette.grey[50],
  '& .ant-empty-img-1': {
    fill: theme.palette.mode === 'light' ? '#aeb8c2' : '#262626',
  },
  '& .ant-empty-img-2': {
    fill: theme.palette.mode === 'light' ? '#f5f5f7' : '#595959',
  },
  '& .ant-empty-img-3': {
    fill: theme.palette.mode === 'light' ? '#dce0e6' : '#434343',
  },
  '& .ant-empty-img-4': {
    fill: theme.palette.mode === 'light' ? '#fff' : '#1c1c1c',
  },
  '& .ant-empty-img-5': {
    fillOpacity: theme.palette.mode === 'light' ? '0.8' : '0.08',
    fill: theme.palette.mode === 'light' ? '#f5f5f5' : '#fff',
  },
}));

// ── Avatar Utilities ──────────────────────────────────────────────

/* export function stringAvatar(name: string) {
  return {
    children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
  };
} */

/**
 * Extracts initials from a full name for use in MUI Avatar `children`.
 * Handles names with any number of words (e.g., "John Doe" -> "JD").
 */
export function stringAvatar(name: string) {
  const words = name?.split(' ');
  const initialsArray = words?.map(word => word?.charAt(0));
  return {
    children: initialsArray?.join(''),
  };
}

// ── Empty State Overlays ──────────────────────────────────────────
// Used as `slots.noRowsOverlay` / `slots.noResultsOverlay` in MUI DataGrid components.
// Each variant renders the same Ant-Design-inspired illustration SVG with
// context-specific messaging underneath.

/**
 * Generic "no rows" overlay for data grids with customizable message and description.
 *
 * @param text - Primary empty-state heading
 * @param description - Optional secondary text shown below the heading
 */
export function CustomNoRowsOverlay({ text = 'No records found', description = null, ...rest }: { text?: string; description?: string | null; [key: string]: any }) {
  return (
    <StyledGridOverlay>
      <svg width='120' height='100' viewBox='0 0 184 152' aria-hidden focusable='false'>
        <g fill='none' fillRule='evenodd'>
          <g transform='translate(24 31.67)'>
            <ellipse className='ant-empty-img-5' cx='67.797' cy='106.89' rx='67.797' ry='12.668' />
            <path
              className='ant-empty-img-1'
              d='M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z'
            />
            <path className='ant-empty-img-2' d='M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z' />
            <path
              className='ant-empty-img-3'
              d='M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z'
            />
          </g>
          <path
            className='ant-empty-img-3'
            d='M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z'
          />
          <g className='ant-empty-img-4' transform='translate(149.65 15.383)'>
            <ellipse cx='20.654' cy='3.167' rx='2.849' ry='2.815' />
            <path d='M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z' />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1, textAlign: 'center' }}>
        <Typography variant='h6' sx={{ mb: 1, textAlign: 'center' }}>
          {text}
        </Typography>
        {description && (
          <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center' }}>
            {description}
          </Typography>
        )}
      </Box>
    </StyledGridOverlay>
  );
}

/** Empty-state overlay for media attachment grids. */
export function CustomNoMediaOverlay() {
  return (
    <StyledGridOverlay>
      <svg width='120' height='100' viewBox='0 0 184 152' aria-hidden focusable='false'>
        <g fill='none' fillRule='evenodd'>
          <g transform='translate(24 31.67)'>
            <ellipse className='ant-empty-img-5' cx='67.797' cy='106.89' rx='67.797' ry='12.668' />
            <path
              className='ant-empty-img-1'
              d='M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z'
            />
            <path className='ant-empty-img-2' d='M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z' />
            <path
              className='ant-empty-img-3'
              d='M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z'
            />
          </g>
          <path
            className='ant-empty-img-3'
            d='M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z'
          />
          <g className='ant-empty-img-4' transform='translate(149.65 15.383)'>
            <ellipse cx='20.654' cy='3.167' rx='2.849' ry='2.815' />
            <path d='M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z' />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>No media attached</Box>
    </StyledGridOverlay>
  );
}

/** Empty-state overlay for document attachment grids. */
export function CustomNoDocumentOverlay() {
  return (
    <StyledGridOverlay>
      <svg width='120' height='100' viewBox='0 0 184 152' aria-hidden focusable='false'>
        <g fill='none' fillRule='evenodd'>
          <g transform='translate(24 31.67)'>
            <ellipse className='ant-empty-img-5' cx='67.797' cy='106.89' rx='67.797' ry='12.668' />
            <path
              className='ant-empty-img-1'
              d='M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z'
            />
            <path className='ant-empty-img-2' d='M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z' />
            <path
              className='ant-empty-img-3'
              d='M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z'
            />
          </g>
          <path
            className='ant-empty-img-3'
            d='M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z'
          />
          <g className='ant-empty-img-4' transform='translate(149.65 15.383)'>
            <ellipse cx='20.654' cy='3.167' rx='2.849' ry='2.815' />
            <path d='M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z' />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>No documents attached</Box>
    </StyledGridOverlay>
  );
}

/** Empty-state overlay for video attachment grids. */
export function CustomNoVideoOverlay() {
  return (
    <StyledGridOverlay>
      <svg width='120' height='100' viewBox='0 0 184 152' aria-hidden focusable='false'>
        <g fill='none' fillRule='evenodd'>
          <g transform='translate(24 31.67)'>
            <ellipse className='ant-empty-img-5' cx='67.797' cy='106.89' rx='67.797' ry='12.668' />
            <path
              className='ant-empty-img-1'
              d='M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z'
            />
            <path className='ant-empty-img-2' d='M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z' />
            <path
              className='ant-empty-img-3'
              d='M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z'
            />
          </g>
          <path
            className='ant-empty-img-3'
            d='M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z'
          />
          <g className='ant-empty-img-4' transform='translate(149.65 15.383)'>
            <ellipse cx='20.654' cy='3.167' rx='2.849' ry='2.815' />
            <path d='M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z' />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>No videos attached</Box>
    </StyledGridOverlay>
  );
}

interface NoRowsProjectLocationsProps {
  /** When true, renders skeleton placeholders instead of message/buttons */
  loadingState?: boolean;
  buttonText1?: string;
  buttonText2?: string;
  buttonVariant1?: 'text' | 'contained' | 'outlined';
  buttonVariant2?: 'text' | 'contained' | 'outlined';
  noRowsMessage?: string;
  buttononClick1?: () => void;
  buttononClick2?: () => void;
}

/**
 * Empty-state overlay with up to two action buttons and a loading skeleton state.
 * Used in project/location grids where users can take action (e.g., create new items)
 * directly from the empty state.
 */
export const NoRowsProjectLocations: React.FC<NoRowsProjectLocationsProps> = ({
  loadingState = true,
  buttonText1 = 'Button 1',
  buttonText2 = 'Button 2',
  buttonVariant1 = 'outlined',
  buttonVariant2 = 'contained',
  noRowsMessage = 'No Rows',
  buttononClick1,
  buttononClick2,
}) => {
  return (
    <StyledGridOverlay>
      <svg width='120' height='100' viewBox='0 0 184 152' aria-hidden focusable='false'>
        <g fill='none' fillRule='evenodd'>
          <g transform='translate(24 31.67)'>
            <ellipse className='ant-empty-img-5' cx='67.797' cy='106.89' rx='67.797' ry='12.668' />
            <path
              className='ant-empty-img-1'
              d='M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z'
            />
            <path className='ant-empty-img-2' d='M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z' />
            <path
              className='ant-empty-img-3'
              d='M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z'
            />
          </g>
          <path
            className='ant-empty-img-3'
            d='M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z'
          />
          <g className='ant-empty-img-4' transform='translate(149.65 15.383)'>
            <ellipse cx='20.654' cy='3.167' rx='2.849' ry='2.815' />
            <path d='M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z' />
          </g>
        </g>
      </svg>
      {loadingState ? <Skeleton width={300} /> : <Box sx={{ mt: 1 }}>{noRowsMessage}</Box>}
      <Stack mt={3} flexDirection='row' gap={2}>
        {buttonText1 && (
          <>
            {loadingState ? (
              <Skeleton width={150} height={40} />
            ) : (
              <Button onClick={buttononClick1} variant={buttonVariant1}>
                {buttonText1}
              </Button>
            )}
          </>
        )}
        {buttonText2 && (
          <>
            {loadingState ? (
              <Skeleton width={150} height={40} />
            ) : (
              <Button onClick={buttononClick2} variant={buttonVariant2} sx={{ mt: '0 !important' }}>
                {buttonText2}
              </Button>
            )}
          </>
        )}
      </Stack>
    </StyledGridOverlay>
  );
};

interface NoRowsWithMsgProps {
  loadingState?: boolean;
  noRowsMessage?: string;
}

/** Simple empty-state overlay with a customizable message and skeleton loading state. */
export const NoRowsWithMsg: React.FC<NoRowsWithMsgProps> = ({ loadingState = true, noRowsMessage = 'No Rows' }) => {
  return (
    <StyledGridOverlay>
      <svg width='120' height='100' viewBox='0 0 184 152' aria-hidden focusable='false'>
        <g fill='none' fillRule='evenodd'>
          <g transform='translate(24 31.67)'>
            <ellipse className='ant-empty-img-5' cx='67.797' cy='106.89' rx='67.797' ry='12.668' />
            <path
              className='ant-empty-img-1'
              d='M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z'
            />
            <path className='ant-empty-img-2' d='M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z' />
            <path
              className='ant-empty-img-3'
              d='M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z'
            />
          </g>
          <path
            className='ant-empty-img-3'
            d='M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z'
          />
          <g className='ant-empty-img-4' transform='translate(149.65 15.383)'>
            <ellipse cx='20.654' cy='3.167' rx='2.849' ry='2.815' />
            <path d='M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z' />
          </g>
        </g>
      </svg>
      {loadingState ? <Skeleton width={300} /> : <Box sx={{ mt: 1 }}>{noRowsMessage}</Box>}
    </StyledGridOverlay>
  );
};

// ── Text Utilities ────────────────────────────────────────────────

/**
 * Replaces the first occurrence of `anchorText` within `text` with an
 * `<a>` tag that links to `redirectUrl` (opens in a new tab).
 * Returns the original text unchanged if any argument is falsy or the
 * substring is not found.
 */
export const replaceWithAnchorTag = (text: any, anchorText: any, redirectUrl: any) => {
  if (!text || !anchorText || !redirectUrl) {
    return text;
  }

  const startIndex = text.indexOf(anchorText);
  if (startIndex === -1) {
    return text;
  }

  const endIndex = startIndex + anchorText.length;
  const beforeAnchor = text.slice(0, startIndex);
  const afterAnchor = text.slice(endIndex);
  const redirectedURL = redirectUrl;
  const replacingString = (
    <a href={redirectedURL} target='_blank' rel='noreferrer'>
      <b>{anchorText}</b>
    </a>
  );

  return (
    <>
      {beforeAnchor}
      {replacingString}
      {afterAnchor}
    </>
  );
};

/** Search/filter empty-state overlay prompting the user to adjust their filters. */
export function CustomNoResultOverlay() {
  return (
    <StyledGridOverlay>
      <svg width='120' height='100' viewBox='0 0 184 152' aria-hidden focusable='false'>
        <g fill='none' fillRule='evenodd'>
          <g transform='translate(24 31.67)'>
            <ellipse className='ant-empty-img-5' cx='67.797' cy='106.89' rx='67.797' ry='12.668' />
            <path
              className='ant-empty-img-1'
              d='M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z'
            />
            <path className='ant-empty-img-2' d='M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z' />
            <path
              className='ant-empty-img-3'
              d='M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z'
            />
          </g>
          <path
            className='ant-empty-img-3'
            d='M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z'
          />
          <g className='ant-empty-img-4' transform='translate(149.65 15.383)'>
            <ellipse cx='20.654' cy='3.167' rx='2.849' ry='2.815' />
            <path d='M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z' />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>
        <Stack gap={0.5} alignItems='center'>
          <Typography variant='h5'>Sorry, no results found</Typography>
          <Typography variant='body2'>Try modifying your filters to find what you are looking for.</Typography>
        </Stack>
      </Box>
    </StyledGridOverlay>
  );
}

// ── Date & Time Formatting ────────────────────────────────────────

/**
 * Formats a Date to a short "Mon DD" string (e.g., "Jan 5").
 * If the input is already a string, returns it as-is.
 */
export const formatCustomDate = (date: Date | string): string => {
  if (typeof date === 'string') {
    return date;
  }
  const month = date.toLocaleString('default', { month: 'short' });
  const day = date.getDate();
  return `${month} ${day}`;
};

// export const formatCustomCompleteDate = (date: Date): string => {
//   const month = date.toLocaleString('default', { month: 'numeric' });
//   const day = date.getDate();
//   const year = date.getFullYear();
//   return `${month}/${day}/${year}`;
// };

/**
 * Formats a date according to a user-selected date format string.
 * Supports EUR, USA, JIS, ISO, Julian, and human-readable variants.
 * The `dateFormat` values match the options exposed in the app's settings UI.
 *
 * @param date - Date object, ISO string, or undefined
 * @param dateFormat - Format label from settings (e.g., `"USA (MM/DD/YYYY)"`)
 * @returns Formatted date string, or empty string for invalid/missing input
 */
export const formatCustomCompleteDate = (date: Date | string | undefined, dateFormat: string): string => {
  if (!date) {
    return '';
  }

  // Convert string date to Date object if necessary
  if (typeof date === 'string') {
    date = new Date(date);
  }

  // Check if date is a valid Date object
  if (isNaN(date.getTime())) {
    return '';
  }

  const month = date.getMonth() + 1; // getMonth() is zero-based
  const day = date.getDate();
  const year = date.getFullYear();

  const shortMonthName = date.toLocaleString('default', { month: 'short' }); // Get abbreviated month name
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getDay()];

  switch (dateFormat) {
    case 'EUR (DD/MM/YYYY)':
      return `${day}/${month}/${year}`;
    case 'EUR (DD.MM.YYYY)':
      return `${day}.${month}.${year}`;
    case 'USA (MM/DD/YYYY)':
      return `${month}/${day}/${year}`;
    case 'JIS (YYYY/MM/DD)':
      return `${year}/${month}/${day}`; // Original JIS format with slashes
    case 'JIS (YYYY-MM-DD)':
      return `${year}-${month}-${day}`; // JIS format with dashes
    case 'DMY (Day, month, year)':
      return `${dayName}, ${day} ${shortMonthName} ${year}`;
    case 'MDY (Month, day, year)':
      return `${shortMonthName} ${day}, ${year}`;
    case 'YMD (Year, Month, Day)':
      return `${year}, ${shortMonthName} ${day}`;
    case 'JUL (YYYY - DDD)':
      // Julian format: convert calendar date to day-of-year (1-366)
      const start = new Date(year, 0, 0);
      const currentDate = new Date(year, month - 1, day);
      const diff = currentDate.getTime() - start.getTime();
      const oneDay = 1000 * 60 * 60 * 24;
      const dayOfYear = Math.floor(diff / oneDay);
      return `${year} - ${dayOfYear}`;
    case 'ISO (YYYY-MM-DD)':
      const isoDate = new Date(year, month - 1, day); // ISO format date
      return isoDate.toISOString().split('T')[0]; // Returns the ISO formatted date (YYYY-MM-DD)
    default:
      // Assuming default is 'USA (MM/DD/YYYY)' if the format doesn't match any case
      return `${month}/${day}/${year}`;
  }
};

/**
 * Formats a 12-hour time string (e.g., `"2:30:00 PM"`) to the given format.
 * Supports 24-hour, 12-hour with AM/PM, and HH:MM variants.
 *
 * @param timeString - Time in `"HH:MM:SS AM/PM"` format (as stored by the backend)
 * @param timeFormat - Format label from settings (e.g., `"USA (HH:MM AM/PM)"`)
 */
export const formatCustomTime = (timeString: string, timeFormat: string): string => {
  const [time, ampm] = timeString.split(' ');
  const [hoursStr, minutesStr, secondsStr] = time.split(':');
  // const hours24 = parseInt(hoursStr, 10) + (ampm === 'PM' ? 12 : 0); // Adjust for PM
  let hours24 = parseInt(hoursStr, 10);

  // 12 AM → 0, 12 PM → 12; all other hours add 12 for PM
  if (hours24 === 12) {
    hours24 = ampm === 'AM' ? 0 : 12;
  } else {
    hours24 = hours24 + (ampm === 'PM' ? 12 : 0);
  }
  const hours12 = hours24 % 12 || 12;

  const minutes = parseInt(minutesStr, 10);
  const seconds = parseInt(secondsStr || '00', 10); // Ensure seconds is parsed as an integer

  // Helper to pad single digits with leading zero
  const pad = (num: number) => num.toString().padStart(2, '0');

  switch (timeFormat) {
    case 'HMS (HH:MM:SS)':
    case 'EUR (HH:MM:SS)':
    case 'JIS (HH:MM:SS)':
      return `${pad(hours24)}:${pad(minutes)}:${pad(seconds)}`;

    case 'ISO (HH:MM:SS)':
      return `${pad(hours24)}:${pad(minutes)}:${pad(seconds)}`;

    case 'USA (HH:MM:SS AM/PM)':
      return `${pad(hours12)}:${pad(minutes)}:${pad(seconds)} ${ampm}`;

    case 'USA (HH:MM AM/PM)':
      return `${pad(hours12)}:${pad(minutes)} ${ampm}`;

    case 'HH:MM':
      return `${pad(hours24)}:${pad(minutes)}`;

    default:
      // You can define a default behavior, such as the 24-hour format
      return `${pad(hours24)}:${pad(minutes)}`;
  }
  // switch (timeFormat) {
  //   case 'HH:MM:SS XM':
  //     return `${pad(hours12)}:${pad(minutes)}:${pad(seconds)} ${ampm}`;
  //   case 'HH:MM':
  //     return `${pad(hours24)}:${pad(minutes)}`;
  //   case 'HH:MM XM':
  //     return `${pad(hours12)}:${pad(minutes)} ${ampm}`;
  //   default:
  //     // You could return a default format
  //     return `${pad(hours24)}:${pad(minutes)}`;
  // }
};

// ── Link & Navigation ─────────────────────────────────────────────

interface RouterLinkProps {
  href: string;
  children: React.ReactNode;
}

/** Thin wrapper around Next.js `Link` that strips default anchor styling. */
export const CustomRouterLink: React.FC<RouterLinkProps> = ({ href, children }) => {
  return (
    <NextLink href={href} passHref style={{ textDecoration: 'none' }}>
      <Box>{children}</Box>
    </NextLink>
  );
};

// ── Export Utilities ──────────────────────────────────────────────

/**
 * Generates a filename-safe timestamp string in `DD-MM-YYYY HH MM AM/PM` format.
 * Used to append human-readable timestamps to exported file names (CSV, Excel, etc.).
 */
export const formatExportTimestamp = (date: Date = new Date()): string => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';

  // Convert to 12-hour format
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 should be 12
  const hoursStr = hours.toString().padStart(2, '0');

  return `${day}-${month}-${year} ${hoursStr} ${minutes} ${ampm}`;
};
