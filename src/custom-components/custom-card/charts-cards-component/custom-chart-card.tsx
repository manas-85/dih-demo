import React, { useState } from 'react';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Card,
  CardContent,
  Stack,
  Avatar,
  SvgIcon,
  Typography,
  Skeleton,
  Divider,
  Grid,
  ToggleButtonGroup,
  ToggleButton,
  Box,
  Tabs,
  Tab,
} from '@mui/material';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import BarCharts from 'src/custom-components/apex-charts/bar-chart';
import { DashboardLineChart } from 'src/sections/dashboard/dashboard-charts/line-chart';
import { DashboardLineChartDaily } from 'src/sections/dashboard/dashboard-charts/line-chart-daily';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 2, pb: 1 }}>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

function tabProps(index: number) {
  return {
    id: `tab-${index}`,
    'aria-controls': `tabpanel-${index}`,
  };
}

export interface ToggleOption {
  label: string;
  content: React.ReactNode;
}

export interface TabItem {
  label?: string;
  content?: React.ReactNode;
  toggleOptions?: ToggleOption[];
}

export interface CustomChartCardProps {
  showTitle?: boolean;
  title: string;
  showHeaderContent?: boolean;
  headerContent?: React.ReactElement<any> | React.ReactNode;
  showStatus?: boolean;
  statusContent?: React.ReactElement<any> | React.ReactNode;
  tabsContent?: TabItem[];
  toggleButtonContent?: ToggleOption[];
  showContent?: boolean;
  contentPaddingX?: number | string;
  contentPaddingY?: number | string;
  content?: React.ReactElement<any> | React.ReactNode;
}

export const CustomChartCard: React.FC<CustomChartCardProps> = ({
  showTitle = true,
  title,
  showHeaderContent = false,
  headerContent,
  showStatus = false,
  statusContent,
  tabsContent = [],
  toggleButtonContent = [],
  showContent = false,
  contentPaddingX = 2,
  contentPaddingY = 2,
  content,
}) => {
  const loading = useLoadingDelay(1000);
  const [currentTab, setCurrentTab] = useState(0);
  const [currentToggle, setCurrentToggle] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
    setCurrentToggle(0);
  };

  const handleToggleChange = (event: React.MouseEvent<HTMLElement>, newOption: number) => {
    setCurrentToggle(newOption);
  };

  const currentTabContent = tabsContent[currentTab];
  const hasTabs = tabsContent.length > 0;
  const hasToggleOptions =
    toggleButtonContent.length > 0 ||
    (currentTabContent?.toggleOptions && currentTabContent.toggleOptions.length > 0);
  const effectiveToggleOptions =
    toggleButtonContent.length > 0 ? toggleButtonContent : currentTabContent?.toggleOptions || [];

  return (
    <>
      <Card
        sx={{
          height: '100%',
          width: '100%',
          position: 'relative',
        }}
      >
        <CardContent
          sx={{
            '&.MuiCardContent-root': {
              padding: '0px',
              // height: '732px',
            },
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            px={3}
            pt={4}
            pb={2}
          >
            {showTitle && (
              <Stack>
                <Typography variant="h6">
                  {loading ? (
                    <Skeleton
                      width={100}
                      height={30}
                    />
                  ) : (
                    title
                  )}
                </Typography>
              </Stack>
            )}

            {showHeaderContent && (
              <Stack>
                {loading ? (
                  <Skeleton
                    width={200}
                    height={40}
                  />
                ) : (
                  headerContent
                )}
              </Stack>
            )}
          </Stack>
          <Divider />
          {showStatus && (
            <Stack
              sx={{
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? theme.palette.neutral[700] : 'primary.lightest',
                padding: 2,
              }}
            >
              {statusContent}
            </Stack>
          )}
          {showContent && (
            <Stack
              px={contentPaddingX}
              py={contentPaddingY}
            >
              {content}
            </Stack>
          )}
          {hasTabs && (
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
              <Tabs
                value={currentTab}
                onChange={handleTabChange}
                aria-label="tabs"
                sx={{
                  '& .Mui-selected .MuiStack-root .MuiAvatar-root': {
                    backgroundColor: 'primary.main',
                    color: 'common.white',
                  },
                }}
              >
                {tabsContent.map((tab, index) => (
                  <Tab
                    key={index}
                    label={
                      <Stack
                        direction="row"
                        gap={1}
                        alignItems="center"
                      >
                        {tab.label}
                      </Stack>
                    }
                    {...tabProps(index)}
                  />
                ))}
              </Tabs>
            </Box>
          )}
          {hasTabs ? (
            <TabPanel
              value={currentTab}
              index={currentTab}
            >
              <Stack
                px={2}
                pt={0}
              >
                {hasToggleOptions ? (
                  <>
                    <Stack
                      display="flex"
                      flexDirection="row"
                      justifyContent="flex-end"
                      alignItems="center"
                    >
                      <Stack>
                        <ToggleButtonGroup
                          color="primary"
                          value={currentToggle}
                          exclusive
                          onChange={handleToggleChange}
                          aria-label="toggle"
                          sx={{ height: '42px' }}
                        >
                          {effectiveToggleOptions.map((option, index) => (
                            <ToggleButton
                              key={index}
                              sx={{ textTransform: 'none', color: 'text.secondary' }}
                              value={index}
                              onClick={() => setCurrentToggle(index)}
                            >
                              {option.label}
                            </ToggleButton>
                          ))}
                        </ToggleButtonGroup>
                      </Stack>
                    </Stack>
                    {effectiveToggleOptions.map((option, index) => (
                      <TabPanel
                        key={index}
                        value={currentToggle}
                        index={index}
                      >
                        {loading ? (
                          <Skeleton
                            width="100%"
                            height={400}
                          />
                        ) : (
                          option.content
                        )}
                      </TabPanel>
                    ))}
                  </>
                ) : loading ? (
                  <Skeleton
                    width="100%"
                    height={600}
                  />
                ) : (
                  currentTabContent.content
                )}
              </Stack>
            </TabPanel>
          ) : (
            hasToggleOptions && (
              <Stack
                px={2}
                pt={0}
              >
                <Stack
                  display="flex"
                  flexDirection="row"
                  justifyContent="flex-end"
                  alignItems="center"
                >
                  <Stack mt={2}>
                    <ToggleButtonGroup
                      color="primary"
                      value={currentToggle}
                      exclusive
                      onChange={handleToggleChange}
                      aria-label="toggle"
                      sx={{ height: '42px' }}
                    >
                      {toggleButtonContent.map((option, index) => (
                        <ToggleButton
                          key={index}
                          sx={{ textTransform: 'none', color: 'text.secondary' }}
                          value={index}
                          onClick={() => setCurrentToggle(index)}
                        >
                          {option.label}
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                  </Stack>
                </Stack>
                {toggleButtonContent.map((option, index) => (
                  <TabPanel
                    key={index}
                    value={currentToggle}
                    index={index}
                  >
                    {loading ? (
                      <Skeleton
                        width="100%"
                        sx={{ minHeight: '500px', maxHeight: '600px' }}
                      />
                    ) : (
                      option.content
                    )}
                  </TabPanel>
                ))}
              </Stack>
            )
          )}
        </CardContent>
      </Card>
    </>
  );
};
