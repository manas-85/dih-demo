import React, { FC, useEffect, useState, MouseEvent } from 'react';
import { Box, IconButton, Stack, Typography, Card, Checkbox, Divider, Link, AvatarGroup, Avatar, Tooltip } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical } from '@fortawesome/pro-light-svg-icons';
import { formatCustomCompleteDate, formatCustomTime } from 'src/custom-components/reusable-functions/functions';
import { FileIcon } from 'src/components/file-icon';
import Image from 'next/image';

interface GalleryCardProps {
  onLinkClick?: URL | string | (() => void);
  onLinkClickFunction?: () => void;
  onMenuClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onCheckClick?: () => void;
  onImageClick?: () => void;
  onCustomClick?: () => void;
  id?: number | string;
  title?: string;
  iconImg?: string;
  extension?: string | null;
  galleryImg?: string | null;
  type?: string;
  uploaded?: string;
  date?: Date;
  time?: string;
  size?: string | number;
  tooltip?: string;
  selected?: boolean;
}
const GalleryCard: FC<GalleryCardProps> = ({
  onLinkClick = '#',
  onMenuClick,
  onCheckClick,
  onImageClick,
  onCustomClick,
  id = 1,
  title = 'Title',
  iconImg = '/assets/icons/icon-pdf.svg',
  extension = null,
  galleryImg = '/assets/locationMedia/mediaFolderImages/1.png',
  type = 'Image',
  uploaded = 'User',
  date = new Date('4/16/2024'),
  time = '06:58 PM',
  size = 100,
  tooltip = '',
  selected = false,
}) => {
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null
  const onInit = () => {
    console.log('lightGallery has been initialized');
  };
  return (
    <>
      {type !== 'Image' && type !== 'Video' ? (
        /* Document Card - Shows icon and direct download link */
        <Card
          key={id}
          onClick={onCustomClick}
          sx={{
            backgroundColor: 'background.paper',
            boxShadow: 0,
            border: '2px solid transparent',
            cursor: onCustomClick ? 'pointer' : 'default',

            '& .MuiIconButton-root': {
              opacity: 0,
            },
            transition: theme =>
              theme.transitions.create(['background-color, box-shadow, opacity, border'], {
                easing: theme.transitions.easing.easeInOut,
                duration: 200,
              }),
            '&:hover': {
              borderColor: 'primary.main',
              /* boxShadow: 16,
              '& .MuiIconButton-root': {
                opacity: 1,
              }, */
            },
          }}
          variant='outlined'
        >
          <Stack
            alignItems='center'
            direction='row'
            justifyContent='space-between'
            spacing={3}
            sx={{
              pt: 2,
              px: 2,
            }}
            onClick={e => e.stopPropagation()}
          >
            <Checkbox checked={selected} onChange={onCheckClick} inputProps={{ 'aria-label': 'Select document' }} />
            <IconButton aria-label='project-menu' sx={{ width: '34px' }} onClick={onMenuClick}>
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
            </IconButton>
          </Stack>
          <Box sx={{ p: 2 }}>
            <Box
              sx={{
                display: 'flex',
                mb: 1,
              }}
            >
              <Box
                sx={{
                  display: 'inline-flex',
                  cursor: 'pointer',
                }}
              >
                {extension ? (
                  <FileIcon extension={extension} />
                ) : (
                  <Image
                    src={iconImg}
                    alt={title || 'File icon'}
                    width={48}
                    height={48}
                    style={{ objectFit: 'contain' }}
                  />
                )}
              </Box>
            </Box>
            <Typography sx={{ cursor: 'pointer' }} variant='subtitle2'>
              <Link color='inherit' href={typeof onLinkClick === 'string' ? onLinkClick : onLinkClick?.toString() || '#'} target='_blank'>
                {title}
              </Link>
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={1}>
              <div>
                <Typography color='text.secondary' variant='body2'>
                  {size} KB
                </Typography>
              </div>
              {/* <div>
              <AvatarGroup max={3}>
                <Tooltip title={uploaded}>
                  <Avatar
                    key={1}
                    sx={{
                      width: '25px',
                      height: '25px',
                      fontSize: '12px',
                      backgroundColor: 'gray',
                    }}
                  />
                </Tooltip>
              </AvatarGroup>
            </div> */}
            </Stack>
            <Typography color='text.secondary' variant='caption'>
              {formatCustomCompleteDate(date, storedDateFormat)} - {formatCustomTime(time, storedTimeFormat)}
            </Typography>
          </Box>
        </Card>
      ) : (
        /* Image/Video Card - Shows preview and opens LightGallery on click */
        <Card
          onClick={onCustomClick}
          sx={{
            backgroundColor: 'background.paper',
            boxShadow: 0,
            border: '2px solid transparent',
            cursor: onCustomClick ? 'pointer' : 'default',
            transition: theme =>
              theme.transitions.create(['background-color, box-shadow, border'], {
                easing: theme.transitions.easing.easeInOut,
                duration: 200,
              }),
            '& .MuiIconButton-root': {
              opacity: 0,
            },
            '&:hover': {
              borderColor: 'primary.main',
              /* boxShadow: 16,
              '& .MuiIconButton-root': {
                opacity: 1,
              }, */
            },
          }}
          variant='outlined'
        >
          <Tooltip title={tooltip} placement='top'>
            <Box
              sx={{
                position: 'relative',
                height: '100%',
                minHeight: '231px',
                '& .MuiStack-root': {
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: '100%',
                  pt: 1,
                },

                '& img': {
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  position: 'absolute',
                },
              }}
            >
              <Stack
                alignItems='center'
                direction='row'
                justifyContent='space-between'
                spacing={3}
                sx={{
                  pt: 2,
                  px: 1,
                }}
                onClick={e => e.stopPropagation()}
              >
                <Checkbox sx={{ zIndex: 1000, color: 'black', opacity: 0.6 }} onChange={onCheckClick} checked={selected} />
                <IconButton sx={{ width: '34px', zIndex: 1000 }} onClick={onMenuClick}>
                  <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
                </IconButton>
              </Stack>
              <Box
                onClick={e => {
                  e.stopPropagation();
                  onImageClick?.();
                }}
                sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}
              >
                {galleryImg ? (
                  <Image
                    src={galleryImg}
                    alt={title || 'Media preview'}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 240px"
                    style={{ objectFit: 'cover' }}
                    unoptimized={galleryImg.startsWith('http')}
                  />
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', p: 4 }}>
                    <FileIcon extension={extension} />
                  </Box>
                )}
              </Box>
            </Box>
          </Tooltip>
        </Card>
      )}
    </>
  );
};

export default GalleryCard;
