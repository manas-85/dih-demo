'use client';

import { Avatar, Box, Chip, Stack, Tooltip, Typography } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import NextLink from 'next/link';
import Image from 'next/image';
import React, { useState } from 'react';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import LightGallery from 'lightgallery/react';
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-thumbnail.css';
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';

import {
  StyledDataGrid,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
  CustomNoMediaOverlay,
  CustomNoDocumentOverlay,
  CustomNoVideoOverlay,
} from '@/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { dataGridStylesDrawerMediaView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { useDateTimeFormats } from '@/custom-hooks';
import { useTheme } from '@mui/material/styles';
import type { AvatarBackgroundColor } from '@/custom-components/avatar-background-color/avatarBgColor';

const DocRows1 = [
  {
    id: 1,
    title: 'Fan Unit test',
    galleryImg: '/assets/locationMedia/mediaFolderImages/3.png',
    img: '/assets/icons/icon-jpg.svg',
    type: 'Image',
    uploaded: 'David Taylor',
    field: 'Fan Unit operational test',
    date: new Date('09/16/2024'),
    time: '12:45 PM',
    size: 41,
  },
];

interface ApprovalMediaTabProps {
  density: GridDensity;
  onDensityChange: (newDensity: GridDensity) => void;
  avatarBackgroundColors: AvatarBackgroundColor[];
}

export const ApprovalMediaTab = ({ density, onDensityChange, avatarBackgroundColors }: ApprovalMediaTabProps) => {
  const theme = useTheme();
  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();
  const [selectedChip, setSelectedChip] = useState('All');
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [, setFilterActive] = useState(false);
  const [rowSelectionModel, setRowSelectionModel] = useState(false);

  const filteredData = selectedChip === 'All' ? DocRows1 : DocRows1.filter(item => item.type === selectedChip);

  const onInit = () => {};

  const docColumns: GridColDef[] = [
    {
      field: 'title',
      headerName: 'Title',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <Box
          sx={{
            '& a': {
              color: 'text.primary',
              textDecoration: 'none',
              fontWeight: '500',
              '&:hover h6': { textDecoration: 'underline' },
            },
          }}
        >
          {params.row.type === 'Document' && (
            <NextLink href={params.row.galleryImg} target='_blank'>
              <Stack alignItems='center' direction='row' spacing={2}>
                <Box sx={{ minWidth: '40px', display: 'flex' }}>
                  <Image src={params.row.img} alt="" aria-hidden="true" width={40} height={40} style={{ maxHeight: '40px', width: 'auto' }} />
                </Box>
                <div>
                  <Tooltip title={params.value}>
                    <Typography noWrap variant='subtitle2'>
                      {params.value}
                    </Typography>
                  </Tooltip>
                  <Typography color='text.secondary' noWrap variant='body2'>
                    {params.row.size} KB
                  </Typography>
                </div>
              </Stack>
            </NextLink>
          )}
          {(params.row.type === 'Image' || params.row.type === 'Video') && (
            <LightGallery onInit={onInit} speed={500} plugins={[lgThumbnail, lgZoom]} addClass='lightGallery-Wrapper'>
              <a data-src={params.row.galleryImg} style={{ cursor: 'pointer' }}>
                <Stack alignItems='center' direction='row' spacing={2}>
                  <Box sx={{ minWidth: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Stack
                      sx={{
                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                        padding: '5px',
                        borderRadius: '5px',
                        width: '45px',
                        height: '30px',
                        position: 'relative',
                        justifyContent: 'center',
                        justifyItems: 'center',
                      }}
                    >
                      <Image src={params.row.galleryImg} alt='Centered Image' fill style={{ objectFit: 'contain' }} />
                    </Stack>
                  </Box>
                  <div>
                    <Tooltip title={params.value}>
                      <Typography noWrap variant='subtitle2'>
                        {params.value}
                      </Typography>
                    </Tooltip>
                    <Typography color='text.secondary' noWrap variant='body2'>
                      {params.row.size} KB
                    </Typography>
                  </div>
                </Stack>
              </a>
            </LightGallery>
          )}
        </Box>
      ),
    },
    {
      field: 'field',
      headerName: 'Field',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => {
        const maxTextLength = 60;
        return params.value && params.value.length > maxTextLength ? (
          <Tooltip title={params.value}>
            <Typography noWrap variant='body2' color='text.primary' sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>
              {`${params.value.substring(0, maxTextLength)}...`}
            </Typography>
          </Tooltip>
        ) : (
          <Typography variant='body2' color='text.primary' sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>
            {params.value}
          </Typography>
        );
      },
    },
    {
      field: 'uploaded',
      headerName: 'Updated By ',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          <Stack direction='row' gap={0.5} alignItems='center'>
            <Avatar
              sx={{
                width: '25px',
                height: '25px',
                fontSize: '12px',
                backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
              }}
              {...stringAvatar(params.value)}
            />
            {params.value}
          </Stack>
        </Box>
      ),
    },
    {
      field: 'date',
      headerName: 'Date & Time',
      minWidth: 120,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <Box>
          {formatCustomCompleteDate(params.value, storedDateFormat)} - {formatCustomTime(params.row.time, storedTimeFormat)}
        </Box>
      ),
    },
  ];

  const chipOptions = [
    { label: 'All', filterValue: 'All' },
    { label: 'Documents', filterValue: 'Form Document' },
    { label: 'Images', filterValue: 'Image' },
    { label: 'Videos', filterValue: 'Video' },
  ];

  return (
    <Box sx={{ maxHeight: 'calc(100dvh - 196px)', mt: '16px' }}>
      <Grid container>
        <Grid lg={12}>
          <Stack direction='row' spacing={1.5} mb={2}>
            {chipOptions.map(chip => (
              <Chip
                key={chip.filterValue}
                label={chip.label}
                style={{
                  backgroundColor: selectedChip === chip.filterValue ? '#6366F1' : '',
                  color: selectedChip === chip.filterValue ? 'white' : '',
                }}
                onClick={() => setSelectedChip(chip.filterValue)}
              />
            ))}
          </Stack>
        </Grid>
      </Grid>
      <div style={{ height: 'calc(100dvh - 212px)', margin: '0px' }}>
        <StyledDataGrid
          rows={filteredData}
          columns={docColumns}
          density={density}
          onDensityChange={onDensityChange}
          sx={dataGridStylesDrawerMediaView}
          getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
          disableRowSelectionOnClick
          disableVirtualization
          checkboxSelection
          slots={{
            toolbar: CustomToolbarDrawer,
            noRowsOverlay: selectedChip === 'Video' ? CustomNoVideoOverlay : selectedChip === 'Form Document' ? CustomNoDocumentOverlay : CustomNoMediaOverlay,
          }}
          slotProps={{
            panel: {
              anchorEl: drawerFilterButtonEl,
              placement: 'bottom',
            },
            toolbar: {
              setDrawerFilterButtonEl,
              setFilterActive,
              showViewButton: true,
              showCreateButton: false,
              showColumnsButton: false,
              showDensitySelector: false,
              showExportButton: false,
              showTrashButton: false,
              showDownloadButton: true,
              showEllipsisMenuButton: false,
              showFilterButton: false,
              menuItems: [
                {
                  text: 'Download All',
                  onClick: () => {
                    console.log('Change Region');
                  },
                },
              ],
              RowSelectionModel: rowSelectionModel,
            } as any,
            columnsPanel: {
              sx: {
                [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                  display: 'none',
                },
              },
            },
          }}
          onRowSelectionModelChange={(newRowSelectionModel: any) => {
            newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
          }}
        />
      </div>
    </Box>
  );
};
