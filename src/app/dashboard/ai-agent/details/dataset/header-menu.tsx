'use client';

import React from 'react';
import {
  Box,
  Button,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Skeleton,
  SvgIcon,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SettingsIcon from '@mui/icons-material/Settings';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import StarsRoundedIcon from '@mui/icons-material/StarsRounded';
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import NumbersRoundedIcon from '@mui/icons-material/NumbersRounded';
import ViewModuleOutlinedIcon from '@mui/icons-material/ViewModuleOutlined';
import RadioButtonCheckedOutlinedIcon from '@mui/icons-material/RadioButtonCheckedOutlined';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import CallMadeOutlinedIcon from '@mui/icons-material/CallMadeOutlined';
import DataObjectOutlinedIcon from '@mui/icons-material/DataObjectOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import VerticalSplitOutlinedIcon from '@mui/icons-material/VerticalSplitOutlined';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBrainCircuit } from '@fortawesome/pro-light-svg-icons';

type ReasoningEffort = 'min' | 'low' | 'mid' | 'high';

export const TYPE_OPTIONS: { value: string; badge?: string }[] = [
  { value: 'Auto' },
  { value: 'Text' },
  { value: 'File' },
  { value: 'Number', badge: 'New' },
  { value: 'Collection' },
  { value: 'Single Select' },
  { value: 'Multi Select' },
  { value: 'URL' },
  { value: 'Reference' },
  { value: 'JSON' },
  { value: 'Hub' },
  { value: 'Page Splitter' },
];

export const TYPE_ICONS: Record<string, React.ReactNode> = {
  Auto: <StarsRoundedIcon fontSize="small" />,
  Text: <NotesOutlinedIcon fontSize="small" />,
  File: <InsertDriveFileOutlinedIcon fontSize="small" />,
  Number: <NumbersRoundedIcon fontSize="small" />,
  Collection: <ViewModuleOutlinedIcon fontSize="small" />,
  'Single Select': <RadioButtonCheckedOutlinedIcon fontSize="small" />,
  'Multi Select': <ChecklistOutlinedIcon fontSize="small" />,
  URL: <LinkOutlinedIcon fontSize="small" />,
  Reference: <CallMadeOutlinedIcon fontSize="small" />,
  JSON: <DataObjectOutlinedIcon fontSize="small" />,
  Hub: <HubOutlinedIcon fontSize="small" />,
  'Page Splitter': <VerticalSplitOutlinedIcon fontSize="small" />,
};

export interface HeaderMenuProps {
  field: string;
  headerName: string;
  loading: boolean;
  isHovered: boolean;
  menuAnchor: HTMLElement | null;
  selectedType: string;
  reasoningEffort: ReasoningEffort;
  onOpen: (field: string, event: React.MouseEvent<HTMLElement>) => void;
  onClose: (field: string) => void;
  onTypeClick: (field: string, event: React.MouseEvent<HTMLElement>) => void;
  onReasoningChange: (value: ReasoningEffort) => void;
  onHover?: (field: string | null) => void;
}

export const HeaderMenu: React.FC<HeaderMenuProps> = ({
  field,
  headerName,
  loading,
  isHovered,
  menuAnchor,
  selectedType,
  reasoningEffort,
  onOpen,
  onClose,
  onTypeClick,
  onReasoningChange,
  onHover,
}) => {
  const menuOpen = Boolean(menuAnchor);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        position: 'relative',
      }}
      onMouseEnter={() => onHover?.(field)}
      onMouseLeave={() => onHover?.(null)}
    >
      {loading ? (
        <Skeleton
          animation="wave"
          variant="rounded"
          width={200}
        />
      ) : (
        <>
          <Typography
            variant="subtitle2"
            fontWeight={600}
          >
            {headerName}
          </Typography>
          <IconButton
            className="header-menu-button"
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onOpen(field, e);
            }}
            onMouseDown={(e) => e.stopPropagation()}
            sx={{
              opacity: isHovered || menuOpen ? 1 : 0,
              transition: 'opacity 0.2s',
              padding: '2px',
              marginLeft: 'auto',
            }}
          >
            <SettingsIcon fontSize="small" />
          </IconButton>
          <Menu
            anchorEl={menuAnchor}
            open={menuOpen}
            onClose={() => onClose(field)}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            PaperProps={{
              sx: {
                minWidth: '400px !important',
                maxWidth: '600px !important',
                maxHeight: '600px !important',
                overflow: 'auto',
              },
            }}
          >
            <Box sx={{ px: 2, pb: 1 }}>
              <Typography variant="h6">{headerName}</Typography>
            </Box>
            <Divider />
            <Box
              sx={{
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <Typography variant="body1">Type</Typography>
              <Button
                variant="text"
                size="small"
                sx={{
                  color: 'text.primary',
                  fontSize: '14px',
                  px: 0.5,
                  py: 0.5,
                  borderRadius: '8px',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                  '& .MuiButton-startIcon': {
                    marginRight: 0.5,
                  },
                }}
                startIcon={<StarsRoundedIcon fontSize="small" />}
                onClick={(event) => {
                  event.stopPropagation();
                  onTypeClick(field, event);
                }}
              >
                {selectedType}
              </Button>
            </Box>
            <Box
              sx={{
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <Typography variant="body1">Tool</Typography>
              <Button
                variant="text"
                size="small"
                sx={{
                  color: 'text.primary',
                  fontSize: '14px',
                  px: 0.5,
                  py: 0.5,
                  borderRadius: '8px',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                  '& .MuiButton-startIcon': {
                    marginRight: 0.5,
                  },
                }}
                startIcon={
                  <SvgIcon
                    sx={{ fontSize: '14px' }}
                    color="action"
                  >
                    <FontAwesomeIcon icon={faBrainCircuit} />
                  </SvgIcon>
                }
              >
                GPT-4o
              </Button>
            </Box>
            <Box
              sx={{
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <Typography variant="body1">Reasoning Effort</Typography>
              <ToggleButtonGroup
                size="small"
                value={reasoningEffort}
                exclusive
                onChange={(_event, value) => {
                  if (value) {
                    onReasoningChange(value);
                  }
                }}
                aria-label="Reasoning Effort"
                sx={{
                  '& .MuiButtonBase-root': {
                    color: 'text.primary',
                    fontSize: '14px',
                    px: 0.5,
                    py: 0.5,
                    lineHeight: 1,
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  },
                }}
              >
                <ToggleButton value="min">Min</ToggleButton>
                <ToggleButton value="low">Low</ToggleButton>
                <ToggleButton value="mid">Mid</ToggleButton>
                <ToggleButton value="high">High</ToggleButton>
              </ToggleButtonGroup>
            </Box>
            <Box
              sx={{
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
                gap: 1,
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <TextField
                size="small"
                fullWidth
                variant="outlined"
                multiline
                minRows={4}
                InputProps={{
                  sx: { alignItems: 'flex-start' },
                }}
                placeholder="who is the Lessor"
              />
              <Button
                fullWidth
                variant="contained"
                color="success"
                size="small"
              >
                Recompute all stale fields
              </Button>
            </Box>
            <Divider />
            <MenuItem onClick={() => onClose(field)}>
              <ListItemIcon sx={{ minWidth: 'auto !important', mr: 1 }}>
                <ArrowUpwardIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Sort Ascending" />
            </MenuItem>
            <MenuItem onClick={() => onClose(field)}>
              <ListItemIcon sx={{ minWidth: 'auto !important', mr: 1 }}>
                <ArrowDownwardIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Sort Descending" />
            </MenuItem>
            <MenuItem onClick={() => onClose(field)}>
              <ListItemIcon sx={{ minWidth: 'auto !important', mr: 1 }}>
                <PushPinOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Pin" />
            </MenuItem>
            <MenuItem onClick={() => onClose(field)}>
              <ListItemIcon sx={{ minWidth: 'auto !important', mr: 1 }}>
                <VisibilityOffOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Hide from view" />
            </MenuItem>
            <Divider />
            <MenuItem onClick={() => onClose(field)}>
              <ListItemIcon sx={{ minWidth: 'auto !important', mr: 1 }}>
                <ContentCopyOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Copy property ID" />
            </MenuItem>
            <MenuItem onClick={() => onClose(field)}>
              <ListItemIcon sx={{ minWidth: 'auto !important', mr: 1 }}>
                <ContentCopyOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Copy property slug" />
            </MenuItem>
            <MenuItem
              onClick={() => onClose(field)}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon sx={{ minWidth: 'auto !important', mr: 1, color: 'error.main' }}>
                <DeleteOutlineOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary="Delete Property" />
            </MenuItem>
          </Menu>
        </>
      )}
    </Box>
  );
};
