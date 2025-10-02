import React, { ElementRef, useRef, useState } from 'react';
import { Box, Stack, styled } from '@mui/system';
// MUI X Premium - Commented out due to expired license
// import { DataGridPremium } from '@mui/x-data-grid-premium';
import { DataGrid } from '@mui/x-data-grid';
import { Typography, Button, Skeleton } from '@mui/material';
import NextLink from 'next/link';
import {DataGridPremium} from "@mui/x-data-grid-premium";

export const convertHexToRGBA = (hexCode: string, opacity = 1) => {
  let hex = hexCode.replace('#', '');

  if (hex.length === 3) {
    hex = `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  if (opacity > 1 && opacity <= 100) {
    opacity = opacity / 100;
  }

  return `rgba(${r},${g},${b},${opacity})`;
};

// MUI X Premium - Commented out due to expired license
// export const StyledDataGrid = styled(DataGridPremium)(({ theme }) => ({
export const StyledDataGrid = styled(DataGridPremium)(({ theme }) => ({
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
})) as any;

export const StyledGridOverlay = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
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

/* export function stringAvatar(name: string) {
  return {
    children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
  };
} */

export function stringAvatar(name: string) {
  const words = name.split(' ');
  const initialsArray = words.map((word) => word.charAt(0));
  return {
    children: initialsArray.join(''),
  };
}

export function CustomNoRowsOverlay() {
  return (
    <StyledGridOverlay>
      <svg
        width="120"
        height="100"
        viewBox="0 0 184 152"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          fillRule="evenodd"
        >
          <g transform="translate(24 31.67)">
            <ellipse
              className="ant-empty-img-5"
              cx="67.797"
              cy="106.89"
              rx="67.797"
              ry="12.668"
            />
            <path
              className="ant-empty-img-1"
              d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z"
            />
            <path
              className="ant-empty-img-2"
              d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            />
            <path
              className="ant-empty-img-3"
              d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z"
            />
          </g>
          <path
            className="ant-empty-img-3"
            d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z"
          />
          <g
            className="ant-empty-img-4"
            transform="translate(149.65 15.383)"
          >
            <ellipse
              cx="20.654"
              cy="3.167"
              rx="2.849"
              ry="2.815"
            />
            <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z" />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>No Records</Box>
    </StyledGridOverlay>
  );
}

export function CustomNoMediaOverlay() {
  return (
    <StyledGridOverlay>
      <svg
        width="120"
        height="100"
        viewBox="0 0 184 152"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          fillRule="evenodd"
        >
          <g transform="translate(24 31.67)">
            <ellipse
              className="ant-empty-img-5"
              cx="67.797"
              cy="106.89"
              rx="67.797"
              ry="12.668"
            />
            <path
              className="ant-empty-img-1"
              d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z"
            />
            <path
              className="ant-empty-img-2"
              d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            />
            <path
              className="ant-empty-img-3"
              d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z"
            />
          </g>
          <path
            className="ant-empty-img-3"
            d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z"
          />
          <g
            className="ant-empty-img-4"
            transform="translate(149.65 15.383)"
          >
            <ellipse
              cx="20.654"
              cy="3.167"
              rx="2.849"
              ry="2.815"
            />
            <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z" />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>No media attached</Box>
    </StyledGridOverlay>
  );
}

export function CustomNoDocumentOverlay() {
  return (
    <StyledGridOverlay>
      <svg
        width="120"
        height="100"
        viewBox="0 0 184 152"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          fillRule="evenodd"
        >
          <g transform="translate(24 31.67)">
            <ellipse
              className="ant-empty-img-5"
              cx="67.797"
              cy="106.89"
              rx="67.797"
              ry="12.668"
            />
            <path
              className="ant-empty-img-1"
              d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z"
            />
            <path
              className="ant-empty-img-2"
              d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            />
            <path
              className="ant-empty-img-3"
              d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z"
            />
          </g>
          <path
            className="ant-empty-img-3"
            d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z"
          />
          <g
            className="ant-empty-img-4"
            transform="translate(149.65 15.383)"
          >
            <ellipse
              cx="20.654"
              cy="3.167"
              rx="2.849"
              ry="2.815"
            />
            <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z" />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>No documents attached</Box>
    </StyledGridOverlay>
  );
}

export function CustomNoVideoOverlay() {
  return (
    <StyledGridOverlay>
      <svg
        width="120"
        height="100"
        viewBox="0 0 184 152"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          fillRule="evenodd"
        >
          <g transform="translate(24 31.67)">
            <ellipse
              className="ant-empty-img-5"
              cx="67.797"
              cy="106.89"
              rx="67.797"
              ry="12.668"
            />
            <path
              className="ant-empty-img-1"
              d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z"
            />
            <path
              className="ant-empty-img-2"
              d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            />
            <path
              className="ant-empty-img-3"
              d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z"
            />
          </g>
          <path
            className="ant-empty-img-3"
            d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z"
          />
          <g
            className="ant-empty-img-4"
            transform="translate(149.65 15.383)"
          >
            <ellipse
              cx="20.654"
              cy="3.167"
              rx="2.849"
              ry="2.815"
            />
            <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z" />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>No videos attached</Box>
    </StyledGridOverlay>
  );
}

interface NoRowsProjectLocationsProps {
  loadingState?: boolean;
  buttonText1?: string;
  buttonText2?: string;
  buttonVariant1?: 'text' | 'contained' | 'outlined';
  buttonVariant2?: 'text' | 'contained' | 'outlined';
  noRowsMessage?: string;
  buttononClick1?: () => void;
  buttononClick2?: () => void;
}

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
      <svg
        width="120"
        height="100"
        viewBox="0 0 184 152"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          fillRule="evenodd"
        >
          <g transform="translate(24 31.67)">
            <ellipse
              className="ant-empty-img-5"
              cx="67.797"
              cy="106.89"
              rx="67.797"
              ry="12.668"
            />
            <path
              className="ant-empty-img-1"
              d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z"
            />
            <path
              className="ant-empty-img-2"
              d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            />
            <path
              className="ant-empty-img-3"
              d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z"
            />
          </g>
          <path
            className="ant-empty-img-3"
            d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z"
          />
          <g
            className="ant-empty-img-4"
            transform="translate(149.65 15.383)"
          >
            <ellipse
              cx="20.654"
              cy="3.167"
              rx="2.849"
              ry="2.815"
            />
            <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z" />
          </g>
        </g>
      </svg>
      {loadingState ? <Skeleton width={300} /> : <Box sx={{ mt: 1 }}>{noRowsMessage}</Box>}
      <Stack
        mt={3}
        flexDirection="row"
        gap={2}
      >
        {buttonText1 && (
          <>
            {loadingState ? (
              <Skeleton
                width={150}
                height={40}
              />
            ) : (
              <Button
                onClick={buttononClick1}
                variant={buttonVariant1}
              >
                {buttonText1}
              </Button>
            )}
          </>
        )}
        {buttonText2 && (
          <>
            {loadingState ? (
              <Skeleton
                width={150}
                height={40}
              />
            ) : (
              <Button
                onClick={buttononClick2}
                variant={buttonVariant2}
                sx={{ mt: '0 !important' }}
              >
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

export const NoRowsWithMsg: React.FC<NoRowsWithMsgProps> = ({
  loadingState = true,
  noRowsMessage = 'No Rows',
}) => {
  return (
    <StyledGridOverlay>
      <svg
        width="120"
        height="100"
        viewBox="0 0 184 152"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          fillRule="evenodd"
        >
          <g transform="translate(24 31.67)">
            <ellipse
              className="ant-empty-img-5"
              cx="67.797"
              cy="106.89"
              rx="67.797"
              ry="12.668"
            />
            <path
              className="ant-empty-img-1"
              d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z"
            />
            <path
              className="ant-empty-img-2"
              d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            />
            <path
              className="ant-empty-img-3"
              d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z"
            />
          </g>
          <path
            className="ant-empty-img-3"
            d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z"
          />
          <g
            className="ant-empty-img-4"
            transform="translate(149.65 15.383)"
          >
            <ellipse
              cx="20.654"
              cy="3.167"
              rx="2.849"
              ry="2.815"
            />
            <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z" />
          </g>
        </g>
      </svg>
      {loadingState ? <Skeleton width={300} /> : <Box sx={{ mt: 1 }}>{noRowsMessage}</Box>}
    </StyledGridOverlay>
  );
};

// Function to replace substrings with anchor tags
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
    <a
      href={redirectedURL}
      target="_blank"
      rel="noreferrer"
    >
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

export function CustomNoResultOverlay() {
  return (
    <StyledGridOverlay>
      <svg
        width="120"
        height="100"
        viewBox="0 0 184 152"
        aria-hidden
        focusable="false"
      >
        <g
          fill="none"
          fillRule="evenodd"
        >
          <g transform="translate(24 31.67)">
            <ellipse
              className="ant-empty-img-5"
              cx="67.797"
              cy="106.89"
              rx="67.797"
              ry="12.668"
            />
            <path
              className="ant-empty-img-1"
              d="M122.034 69.674L98.109 40.229c-1.148-1.386-2.826-2.225-4.593-2.225h-51.44c-1.766 0-3.444.839-4.592 2.225L13.56 69.674v15.383h108.475V69.674z"
            />
            <path
              className="ant-empty-img-2"
              d="M33.83 0h67.933a4 4 0 0 1 4 4v93.344a4 4 0 0 1-4 4H33.83a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            />
            <path
              className="ant-empty-img-3"
              d="M42.678 9.953h50.237a2 2 0 0 1 2 2V36.91a2 2 0 0 1-2 2H42.678a2 2 0 0 1-2-2V11.953a2 2 0 0 1 2-2zM42.94 49.767h49.713a2.262 2.262 0 1 1 0 4.524H42.94a2.262 2.262 0 0 1 0-4.524zM42.94 61.53h49.713a2.262 2.262 0 1 1 0 4.525H42.94a2.262 2.262 0 0 1 0-4.525zM121.813 105.032c-.775 3.071-3.497 5.36-6.735 5.36H20.515c-3.238 0-5.96-2.29-6.734-5.36a7.309 7.309 0 0 1-.222-1.79V69.675h26.318c2.907 0 5.25 2.448 5.25 5.42v.04c0 2.971 2.37 5.37 5.277 5.37h34.785c2.907 0 5.277-2.421 5.277-5.393V75.1c0-2.972 2.343-5.426 5.25-5.426h26.318v33.569c0 .617-.077 1.216-.221 1.789z"
            />
          </g>
          <path
            className="ant-empty-img-3"
            d="M149.121 33.292l-6.83 2.65a1 1 0 0 1-1.317-1.23l1.937-6.207c-2.589-2.944-4.109-6.534-4.109-10.408C138.802 8.102 148.92 0 161.402 0 173.881 0 184 8.102 184 18.097c0 9.995-10.118 18.097-22.599 18.097-4.528 0-8.744-1.066-12.28-2.902z"
          />
          <g
            className="ant-empty-img-4"
            transform="translate(149.65 15.383)"
          >
            <ellipse
              cx="20.654"
              cy="3.167"
              rx="2.849"
              ry="2.815"
            />
            <path d="M5.698 5.63H0L2.898.704zM9.259.704h4.985V5.63H9.259z" />
          </g>
        </g>
      </svg>
      <Box sx={{ mt: 1 }}>
        <Stack
          gap={0.5}
          alignItems="center"
        >
          <Typography variant="h5">Sorry, No results found</Typography>
          <Typography variant="body2">
            Try modifying your filters to find what you are looking for.
          </Typography>
        </Stack>
      </Box>
    </StyledGridOverlay>
  );
}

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

export const formatCustomCompleteDate = (
  date: Date | string | undefined,
  dateFormat: string
): string => {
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
  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    date.getDay()
  ];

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
      const start = new Date(year, 0, 0); // Start of the year
      const currentDate = new Date(year, month - 1, day); // Assuming you have `year`, `month`, and `day` variables as numbers
      const diff = currentDate.getTime() - start.getTime(); // Get the time difference in milliseconds
      const oneDay = 1000 * 60 * 60 * 24; // Milliseconds in a day
      const dayOfYear = Math.floor(diff / oneDay); // Calculate the day of the year
      return `${year} - ${dayOfYear}`;
    case 'ISO (YYYY-MM-DD)':
      const isoDate = new Date(year, month - 1, day); // ISO format date
      return isoDate.toISOString().split('T')[0]; // Returns the ISO formatted date (YYYY-MM-DD)
    default:
      // Assuming default is 'USA (MM/DD/YYYY)' if the format doesn't match any case
      return `${month}/${day}/${year}`;
  }
};

export const formatCustomTime = (timeString: string, timeFormat: string): string => {
  const [time, ampm] = timeString.split(' ');
  const [hoursStr, minutesStr, secondsStr] = time.split(':');
  // const hours24 = parseInt(hoursStr, 10) + (ampm === 'PM' ? 12 : 0); // Adjust for PM
  let hours24 = parseInt(hoursStr, 10);

  // Special handling for 12 AM/PM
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

interface RouterLinkProps {
  href: string;
  children: React.ReactNode;
}

export const CustomRouterLink: React.FC<RouterLinkProps> = ({ href, children }) => {
  return (
    <NextLink
      href={href}
      passHref
      style={{ textDecoration: 'none' }}
    >
      <Box>{children}</Box>
    </NextLink>
  );
};
