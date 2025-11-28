'use client';

import {
  Typography,
  Box,
  Stack,
  Chip,
  List,
  ListItem,
  Switch,
  FormControlLabel,
} from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimesCircle } from '@fortawesome/pro-light-svg-icons';
import { faCheckCircle } from '@fortawesome/pro-solid-svg-icons';
import { useTheme } from '@mui/material/styles';
import { Scrollbar } from 'src/components/scrollbar';

const AssetsResponse: React.FC = () => {
  const theme = useTheme();
  const [analyzedPreview, setAnalyzedPreview] = useState(true);

  return (
    <Stack direction="row">
      <Stack
        direction="column"
        spacing={2}
        width="42%"
      >
        <FormControlLabel
          control={
            <Switch
              checked={analyzedPreview}
              onChange={(e) => setAnalyzedPreview(e.target.checked)}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': {
                  color: theme.palette.primary.main,
                },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: theme.palette.primary.main,
                },
              }}
            />
          }
          label="Analyzed result preview"
        />
        <Box
          sx={{
            width: '100%',
            height: 'auto',
            borderRadius: '30px',
            overflow: 'hidden',
            border: '4px solid',
            borderColor: 'primary.main',
          }}
        >
          <img
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            src={
              analyzedPreview
                ? '/assets/ai-images/asset-highlight.png'
                : '/assets/ai-images/asset.png'
            }
            alt="Asset Response"
          />
        </Box>
      </Stack>
      <Stack
        direction="column"
        spacing={2}
        ml={5}
        width="58%"
      >
        <Box>
          <Typography
            variant="h6"
            sx={{ mb: 1, fontWeight: 600 }}
          >
            Asset Insights Extracted
          </Typography>
          <Typography
            variant="body2"
            sx={{ mb: 3, color: 'text.secondary' }}
          >
            Here's the information the augment detected and organized for you.
          </Typography>

          {/* <Scrollbar
            sx={{
              maxHeight: 'calc(100vh - 342px)',
              overflow: 'auto',
            }}
          > */}
          {/* Extracted Asset Insights */}
          <Box sx={{ mb: 3 }}>
            <List
              sx={{
                py: 0,
                '& .MuiListItem-root': {
                  px: 2,
                  py: 1,
                  borderBottom: '1px solid',
                  borderBottomColor: 'grey.300',
                  gap: 0.75,
                },
              }}
            >
              <ListItem>
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                >
                  Brand:
                </Typography>
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ fontWeight: 600 }}
                >
                  TT2077 (visible on a label in the machinery)
                </Typography>
              </ListItem>
              <ListItem>
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                >
                  Asset Category:
                </Typography>
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ fontWeight: 600 }}
                >
                  Industrial machinery
                </Typography>
              </ListItem>
              <ListItem>
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                >
                  Safety Equipment:
                </Typography>
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ fontWeight: 600 }}
                >
                  White hard hat, safety glasses, ear protection
                </Typography>
              </ListItem>
              <ListItem>
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                >
                  Protective Clothing:
                </Typography>
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ fontWeight: 600 }}
                >
                  Orange coverall
                </Typography>
              </ListItem>
              <ListItem>
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                >
                  Task:
                </Typography>
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ fontWeight: 600 }}
                >
                  The worker appears to be operating or maintaining valves or controls on the
                  machinery
                </Typography>
              </ListItem>
              <ListItem>
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                >
                  Environment:
                </Typography>
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ fontWeight: 600 }}
                >
                  Yellow-painted industrial equipment, multiple pipes and valves visible
                </Typography>
              </ListItem>
            </List>
          </Box>

          {/* Checklist Section */}
          <Box sx={{ mb: 3 }}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Typography
                variant="subtitle2"
                color="success.main"
                sx={{ fontWeight: 600 }}
              >
                Checklist
              </Typography>
              <Chip
                label="1"
                size="small"
                sx={{
                  backgroundColor: 'success.main',
                  color: 'white',
                  fontWeight: 600,
                  minWidth: '24px',
                  height: '24px',
                }}
              />
            </Stack>
            <List
              sx={{
                py: 0,
                '& .MuiListItem-root': {
                  px: 2,
                  py: 1,
                  borderBottom: '1px solid',
                  borderBottomColor: theme.palette.success.main,
                },
              }}
            >
              <ListItem>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                >
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    style={{ color: theme.palette.success.main, fontSize: '18px' }}
                  />
                  <Typography variant="body2">Glasses</Typography>
                </Stack>
              </ListItem>
            </List>
          </Box>

          {/* Not Visible Section */}
          <Box>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Typography
                variant="subtitle2"
                color="primary.main"
                sx={{ fontWeight: 600 }}
              >
                Not Visible
              </Typography>
              <Chip
                label="3"
                size="small"
                sx={{
                  backgroundColor: theme.palette.primary.main,
                  color: 'white',
                  fontWeight: 600,
                  minWidth: '24px',
                  height: '24px',
                }}
              />
            </Stack>
            <Stack spacing={1.5}>
              <List
                sx={{
                  py: 0,
                  '& .MuiListItem-root': {
                    px: 2,
                    py: 1,
                    borderBottom: '1px solid',
                    borderBottomColor: theme.palette.primary.main,
                  },
                }}
              >
                <ListItem>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                  >
                    <FontAwesomeIcon
                      icon={faTimesCircle}
                      style={{ color: theme.palette.primary.main, fontSize: '18px' }}
                    />
                    <Typography variant="body2">Brand</Typography>
                  </Stack>
                </ListItem>
                <ListItem>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                  >
                    <FontAwesomeIcon
                      icon={faTimesCircle}
                      style={{ color: theme.palette.primary.main, fontSize: '18px' }}
                    />
                    <Typography variant="body2">Barcode Number</Typography>
                  </Stack>
                </ListItem>
                <ListItem>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                  >
                    <FontAwesomeIcon
                      icon={faTimesCircle}
                      style={{ color: theme.palette.primary.main, fontSize: '18px' }}
                    />
                    <Typography variant="body2">Model</Typography>
                  </Stack>
                </ListItem>
              </List>
            </Stack>
          </Box>
          {/* </Scrollbar> */}
        </Box>
      </Stack>
    </Stack>
  );
};

export default AssetsResponse;
