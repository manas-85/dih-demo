'use client';

import React, { useEffect, useState } from 'react';
import 'src/sections/dashboard/users/create-user/dialog.css';
import {
  Box,
  Breadcrumbs,
  Link,
  Skeleton,
  Typography,
  Stack,
  Card,
  Chip,
  Switch,
  FormControlLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Divider,
} from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import Grid from '@mui/material/Unstable_Grid2';
import { paths } from 'src/paths';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useTheme } from '@mui/material/styles';

const Page = () => {
  const theme = useTheme();
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const [singleAgent, setSingleAgent] = useState<boolean>(true);
  const [autoSave, setAutoSave] = useState<boolean>(true);
  const [llmProvider, setLlmProvider] = useState<string>('Open AI');
  const [llmVersion, setLlmVersion] = useState<string>('GPT-4o');
  const [modelRange, setModelRange] = useState<number[]>([0, 50]);
  const [maskedValues, setMaskedValues] = useState<string[]>([
    'Credit card',
    'Security code',
    'Card expiry date',
  ]);

  const renderSectionContent = () => {
    const handleMaskedValuesChange = (event: any) => {
      const {
        target: { value },
      } = event;
      setMaskedValues(typeof value === 'string' ? value.split(',') : value);
    };

    return (
      <Stack spacing={4}>
        {/* Agent mode */}
        <Box>
          <Stack spacing={2}>
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 600 }}
              >
                Agent mode
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Assign a task to a single agent or have multiple agents collaborate.
              </Typography>
            </Box>

            <Stack
              direction="column"
              spacing={2}
              sx={{ mt: 1 }}
            >
              <Stack spacing={0}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  justifyContent="space-between"
                  sx={{ width: { xs: '90vw', sm: '500px' } }}
                >
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{ fontWeight: 600 }}
                  >
                    Single agent
                  </Typography>
                  <FormControlLabel
                    sx={{ ml: 0 }}
                    control={
                      <Switch
                        checked={singleAgent}
                        onChange={(e) => setSingleAgent(e.target.checked)}
                      />
                    }
                    label={singleAgent ? 'Yes' : 'No'}
                  />
                </Stack>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ width: '300px', mt: -1 }}
                >
                  These are notifications for comments on your posts and replies to your comments.
                </Typography>
              </Stack>

              <Stack spacing={0}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  justifyContent="space-between"
                  sx={{ width: { xs: '90vw', sm: '500px' } }}
                >
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{ fontWeight: 600 }}
                  >
                    Auto Save
                  </Typography>
                  <FormControlLabel
                    sx={{ ml: 0 }}
                    control={
                      <Switch
                        checked={autoSave}
                        onChange={(e) => setAutoSave(e.target.checked)}
                      />
                    }
                    label={autoSave ? 'Yes' : 'No'}
                  />
                </Stack>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ width: '300px', mt: -1 }}
                >
                  Auto save option enables on all section / pages where edits available.
                </Typography>
              </Stack>
            </Stack>
          </Stack>
        </Box>

        <Divider sx={{ borderColor: 'neutral.200' }} />

        {/* LLM */}
        <Box>
          <Stack spacing={3}>
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 600 }}
              >
                LLM
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Build your custom AI Agent by selecting from a variety of powerful Language Models.
              </Typography>
            </Box>

            <Stack gap={2}>
              {/* Model provider row */}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={4}
                sx={{ width: '60%' }}
              >
                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ Width: '20%', fontWeight: 600 }}
                >
                  Model
                </Typography>
                <Box sx={{ width: '55%' }}>
                  <FormControl
                    fullWidth
                    sx={{
                      backgroundColor:
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                    }}
                  >
                    <Select
                      labelId="llm-provider-label"
                      value={llmProvider}
                      onChange={(e) => setLlmProvider(e.target.value)}
                      displayEmpty
                    >
                      <MenuItem value="Open AI">Open AI</MenuItem>
                      <MenuItem value="Anthropic">Anthropic</MenuItem>
                      <MenuItem value="Azure OpenAI">Azure OpenAI</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Stack>

              {/* Version row */}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={4}
                sx={{ width: '60%' }}
              >
                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ Width: '20%', fontWeight: 600 }}
                >
                  Version
                </Typography>
                <Box sx={{ width: '55%' }}>
                  <FormControl
                    fullWidth
                    sx={{
                      backgroundColor:
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                    }}
                  >
                    <Select
                      labelId="llm-version-label"
                      value={llmVersion}
                      onChange={(e) => setLlmVersion(e.target.value)}
                      displayEmpty
                    >
                      <MenuItem value="GPT-4o">GPT-4o</MenuItem>
                      <MenuItem value="GPT-4.1">GPT-4.1</MenuItem>
                      <MenuItem value="GPT-3.5">GPT-3.5</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Stack>

              {/* Model strength slider row */}
              <Stack
                mt={2}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={4}
                sx={{ width: '60%' }}
              >
                <Typography
                  variant="body2"
                  color="text.primary"
                  sx={{ Width: '20%', fontWeight: 600 }}
                >
                  Model
                </Typography>
                <Box sx={{ width: '55%' }}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={2}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {modelRange[0]}%
                    </Typography>
                    <Slider
                      value={modelRange}
                      onChange={(_, value) => setModelRange(value as number[])}
                      min={0}
                      max={100}
                      step={1}
                      sx={{
                        flexGrow: 1,
                        color: '#F43F5E',
                      }}
                    />
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {modelRange[1]}%
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </Stack>
          </Stack>
        </Box>

        {/* Data masking */}
        {/* <Card sx={{ p: 3 }}>
          <Stack spacing={3}>
            <Box>
              <Typography
                variant="h6"
                sx={{ fontWeight: 600 }}
              >
                Data masking
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
              >
                Select the data types to enable masking on them.
              </Typography>
            </Box>

            <FormControl fullWidth>
              <InputLabel id="data-masking-label">Select values</InputLabel>
              <Select
                labelId="data-masking-label"
                multiple
                value={maskedValues}
                label="Select values"
                onChange={handleMaskedValuesChange}
                renderValue={(selected) => (
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 0.5,
                    }}
                  >
                    {(selected as string[]).map((value) => (
                      <Chip
                        key={value}
                        label={value}
                        size="small"
                      />
                    ))}
                  </Box>
                )}
              >
                <MenuItem value="Credit card">Credit card</MenuItem>
                <MenuItem value="Security code">Security code</MenuItem>
                <MenuItem value="Card expiry date">Card expiry date</MenuItem>
                <MenuItem value="Bank account number">Bank account number</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Card> */}
      </Stack>
    );
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.aiAugment}
                    variant="h2"
                  >
                    AI Agents
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Agent
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          subTitle="Initiate the user creation process by providing the required details below"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Grid
        container
        spacing={1}
        sx={{
          height: 'calc(100dvh - 164px)',
          overflow: 'hidden',
        }}
      >
        <Grid
          xs={12}
          lg={12}
        >
          <Scrollbar
            sx={{
              maxHeight: 'calc(100dvh - 164px)',
              minHeight: 'calc(100dvh - 164px)',
              overflowX: 'hidden',
            }}
            autoHide={true}
          >
            <Box p={2}>{renderSectionContent()}</Box>
          </Scrollbar>
        </Grid>
      </Grid>
    </>
  );
};

export default Page;
