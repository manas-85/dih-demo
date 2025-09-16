import React, { useState, useEffect, Fragment } from 'react';
import {
  Card,
  CardContent,
  Stack,
  Typography,
  Button,
  Box,
  Tabs,
  Tab,
  Grid,
  Avatar,
  Menu,
  MenuItem,
  SvgIcon,
} from '@mui/material';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesSummaryView } from '../custom-datagridpro/dataGridStyles';

export interface GridData {
  rows: any[];
  columns: any[];
  CheckBoxes: boolean;
  isRowSelected?: boolean;
  onRowSelectionModelChange?: (newRowSelectionModel: Array<number | string>) => void;
}

export interface BaseActionButton {
  label: string;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  endIcon?: React.ReactNode;
  color?: 'inherit' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  marginLeft?: number;
}

export interface SimpleButton {
  label: string;
  onClick: () => void;
}

export interface SimpleActionButton extends BaseActionButton {
  type: 'simple';
}

export interface MenuActionButton extends BaseActionButton {
  type: 'menu';
  menuItems: ActionMenuItem[];
}

export type ActionButton = SimpleActionButton | MenuActionButton;

export interface TabContent {
  label?: string;
  content?: React.ReactNode;
  gridData?: GridData;
  actionButtons?: ActionButton[];
  simpleButton?: SimpleButton[];
  count?: number;
}

export interface ActionMenuItem {
  label: string;
  onClick: () => void;
}

export interface CustomCardProps {
  title: string;
  tabsContent: TabContent[];
  defaultTabIndex?: number;
  content?: React.ReactNode;
}

const CustomCard: React.FC<CustomCardProps> = ({
  title,
  tabsContent,
  content,
  defaultTabIndex = 0,
}) => {
  const [selectedTab, setSelectedTab] = useState(defaultTabIndex);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  // const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<any[]>([]);

  const handleActionBtnClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  // Effect to reset the selection model when the selected tab changes
  useEffect(() => {
    // Reset selection model to empty or any initial value for the new tab
    setRowSelectionModel([]);
  }, [selectedTab]);

  // Handler to update the selection model based on grid's selection
  const handleRowSelectionModelChange = (newSelectionModel: any) => {
    setRowSelectionModel(newSelectionModel);
  };

  return (
    <>
      <Card sx={{ height: 'auto', width: '100%', position: 'relative' }}>
        <CardContent sx={{ '&.MuiCardContent-root': { padding: '0px' } }}>
          <Grid container>
            <Grid
              item
              xl={12}
              lg={12}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                p={3}
                pb={1}
              >
                <Typography variant="h6">{title}</Typography>
                <Stack
                  direction="row"
                  spacing={2}
                >
                  {tabsContent[selectedTab]?.actionButtons?.map((actionButton, index) => (
                    <Fragment key={index}>
                      <Button
                        color={actionButton.color || 'primary'}
                        variant="outlined"
                        size="small"
                        // disabled={!tabsContent[selectedTab]?.gridData?.isRowSelected}
                        disabled={rowSelectionModel.length == 0}
                        onClick={
                          actionButton.type === 'menu' ? handleActionBtnClick : actionButton.onClick
                        }
                        endIcon={actionButton.endIcon}
                      >
                        {actionButton.label}
                      </Button>
                      {actionButton.type === 'menu' && (
                        <Menu
                          anchorEl={anchorEl}
                          open={Boolean(anchorEl)}
                          onClose={handleCloseMenu}
                        >
                          {actionButton.menuItems?.map((menuItem, menuItemIndex) => (
                            <MenuItem
                              key={menuItemIndex}
                              onClick={() => {
                                menuItem.onClick();
                                handleCloseMenu();
                              }}
                            >
                              {menuItem.label}
                            </MenuItem>
                          ))}
                        </Menu>
                      )}
                    </Fragment>
                  ))}
                  {tabsContent[selectedTab]?.simpleButton?.map((actionButton, index) => (
                    <Fragment key={index}>
                      <Button
                        onClick={actionButton.onClick}
                        size="small"
                        variant="text"
                      >
                        {actionButton.label}
                      </Button>
                    </Fragment>
                  ))}
                </Stack>
              </Stack>
              {tabsContent.some((tab) => tab.count !== 0) ? (
                <Box sx={{ borderBottom: 1, borderColor: 'divider', mx: 3 }}>
                  <Tabs
                    value={selectedTab}
                    onChange={handleTabChange}
                    aria-label="task tabs"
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
                            spacing={1}
                            gap={1}
                            alignItems="center"
                          >
                            {tab.label}
                            <Avatar sx={{ width: 18, height: 18, fontSize: '0.75rem' }}>
                              {tab.count}
                            </Avatar>
                          </Stack>
                        }
                      />
                    ))}
                  </Tabs>
                </Box>
              ) : (
                <Box sx={{ mt: 2.5 }}></Box>
              )}
              {tabsContent[selectedTab]?.gridData ? (
                <Box sx={{ height: 'calc(100vh - 400px)' }}>
                  <StyledDataGrid
                    rows={tabsContent[selectedTab]?.gridData?.rows || []}
                    columns={tabsContent[selectedTab]?.gridData?.columns || []}
                    sx={dataGridStylesSummaryView}
                    density="standard"
                    pagination={false}
                    disableVirtualization
                    getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                    checkboxSelection={tabsContent[selectedTab]?.gridData?.CheckBoxes}
                    hideFooterRowCount
                    hideFooter
                    hideFooterSelectedRowCount
                    disableRowSelectionOnClick
                    disableColumnMenu
                    slots={{
                      noRowsOverlay: CustomNoRowsOverlay,
                      noResultsOverlay: CustomNoResultOverlay,
                    }}
                    slotProps={{
                      columnsPanel: {
                        sx: {
                          [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                            {
                              display: 'none',
                            },
                        },
                      },
                    }}
                    rowSelectionModel={rowSelectionModel}
                    onRowSelectionModelChange={handleRowSelectionModelChange}
                    // onRowSelectionModelChange={
                    //   tabsContent[selectedTab]?.gridData?.onRowSelectionModelChange
                    // }
                  />
                </Box>
              ) : (
                <CardContent
                  sx={{
                    '&.MuiCardContent-root': {
                      p: '24px',
                    },
                  }}
                >
                  {content}
                </CardContent>
              )}
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </>
  );
};

export default CustomCard;
