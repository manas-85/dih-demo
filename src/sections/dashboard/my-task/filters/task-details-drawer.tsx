import type { FC } from 'react';
import { backdropClasses } from '@mui/material/Backdrop';
import Divider from '@mui/material/Divider';
import Drawer, { drawerClasses } from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import {
  Box,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  Avatar,
  AvatarGroup,
  ButtonBase,
  Button,
  Menu,
  MenuItem,
  Link,
  TextField,
} from '@mui/material';
import React, { ChangeEvent, MouseEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClock,
  faCopy,
  faEdit,
  faEllipsisVertical,
  faExpand,
  faInfoCircle,
  faPaperclip,
  faTimes,
} from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { SeverityPill } from 'src/components/severity-pill';
import { DocumentList } from './documents/document-list';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { Item } from 'src/types/file-manager';
import { fileManagerApi } from 'src/app/api/file-manager';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { useUI } from 'src/lib/hooks/use-ui';

interface TaskDetailsDrawerProps {
  onClose?: () => void;
  open?: boolean;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          <div>{children}</div>
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

type View = 'grid' | 'list';

interface Filters {
  query?: string;
}

type SortDir = 'asc' | 'desc';

interface ItemsSearchState {
  filters: Filters;
  page: number;
  rowsPerPage: number;
  sortBy?: string;
  sortDir?: SortDir;
}

const useItemsSearch = () => {
  const [state, setState] = useState<ItemsSearchState>({
    filters: {
      query: undefined,
    },
    page: 0,
    rowsPerPage: 9,
    sortBy: 'createdAt',
    sortDir: 'desc',
  });

  const handleFiltersChange = useCallback((filters: Filters): void => {
    setState((prevState) => ({
      ...prevState,
      filters,
    }));
  }, []);

  const handleSortChange = useCallback((sortDir: SortDir): void => {
    setState((prevState) => ({
      ...prevState,
      sortDir,
    }));
  }, []);

  const handlePageChange = useCallback(
    (event: MouseEvent<HTMLButtonElement> | null, page: number): void => {
      setState((prevState) => ({
        ...prevState,
        page,
      }));
    },
    []
  );

  const handleRowsPerPageChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setState((prevState) => ({
      ...prevState,
      rowsPerPage: parseInt(event.target.value, 10),
    }));
  }, []);

  return {
    handleFiltersChange,
    handleSortChange,
    handlePageChange,
    handleRowsPerPageChange,
    state,
  };
};

interface ItemsStoreState {
  items: Item[];
  itemsCount: number;
}

const useItemsStore = (searchState: ItemsSearchState) => {
  const isMounted = useMounted();
  const [state, setState] = useState<ItemsStoreState>({
    items: [],
    itemsCount: 0,
  });

  const handleItemsGet = useCallback(async () => {
    try {
      const response = await fileManagerApi.getItems(searchState);

      if (isMounted()) {
        setState({
          items: response.data,
          itemsCount: response.count,
        });
      }
    } catch (err) {
      console.error(err);
    }
  }, [searchState, isMounted]);

  useEffect(
    () => {
      handleItemsGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [searchState]
  );

  const handleDelete = useCallback((itemId: string): void => {
    // api call should be made here, then get the list again
    setState((prevState) => {
      return {
        ...prevState,
        items: prevState.items.filter((item) => item.id !== itemId),
      };
    });
  }, []);

  const handleFavorite = useCallback((itemId: string, value: boolean): void => {
    setState((prevState) => {
      return {
        ...prevState,
        items: prevState.items.map((item) => {
          if (item.id === itemId) {
            return {
              ...item,
              isFavorite: value,
            };
          }

          return item;
        }),
      };
    });
  }, []);

  return {
    handleDelete,
    handleFavorite,
    ...state,
  };
};

export const TaskDetailsDrawer: FC<TaskDetailsDrawerProps> = (props) => {
  const [value, setValue] = React.useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const [anchorExportBtn, setAnchorExportBtn] = React.useState<null | HTMLElement>(null);
  const openExportBtn = Boolean(anchorExportBtn);

  const handleExportBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorExportBtn(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorExportBtn(null);
  };

  const { onClose, open = false } = props;

  const itemsSearch = useItemsSearch();
  const itemsStore = useItemsStore(itemsSearch.state);
  const [view, setView] = useState<View>('list');
  const detailsDialog = useDialog<string>();

  const handleDelete = useCallback(
    (itemId: string): void => {
      // This can be triggered from multiple places, ensure drawer is closed.
      detailsDialog.handleClose();
      itemsStore.handleDelete(itemId);
    },
    [detailsDialog, itemsStore]
  );
  const { openDrawer } = useUI();

  return (
    <Drawer
      anchor="right"
      ModalProps={{
        sx: {
          [`& .${backdropClasses.root}`]: {
            background: 'rgba(17, 25, 39, 0.4)',
            maxHeight: 'calc(100dvh - 100px)',
            maxWidth: openDrawer ? 'calc(100vw - 300px)' : 'calc(100vw - 64px)',
            top: '112px',
            left: openDrawer ? '280px' : '64px',
          },
          '&.MuiDrawer-root': {
            maxHeight: 'calc(100dvh - 100px)',
            maxWidth: openDrawer ? 'calc(100vw - 300px)' : 'calc(100vw - 64px)',
            top: '112px',
            left: openDrawer ? '280px' : '64px',
          },
        },
      }}
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          maxWidth: '100%',
          width: 770,
          marginTop: 14,
          maxHeight: `calc(100dvh - ${14 * 8}px)`,
          borderTopLeftRadius: 0,
          borderBottomLeftRadius: 0,
        },
      }}
    >
      <div>
        <Stack
          alignItems="center"
          direction="row"
          justifyContent="space-between"
          sx={{ px: 3, py: 2, background: (theme) => theme.palette.grey[200] }}
        >
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ color: (theme) => theme.palette.grey[500] }}
            >
              Visit Site
            </Typography>
            <Typography variant="subtitle1">Vendor Allocation</Typography>
          </Box>
          <Stack
            direction="row"
            gap={2}
          >
            <IconButton>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faExpand} />
              </SvgIcon>
            </IconButton>
            <IconButton>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faCopy} />
              </SvgIcon>
            </IconButton>
            <IconButton>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faEdit} />
              </SvgIcon>
            </IconButton>
            <IconButton onClick={onClose}>
              <SvgIcon fontSize="small">
                <FontAwesomeIcon icon={faTimes} />
              </SvgIcon>
            </IconButton>
          </Stack>
        </Stack>
        <Divider />
        <Stack
          spacing={2}
          sx={{ px: 3 }}
        >
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={value}
              onChange={handleChange}
              aria-label="basic tabs example"
            >
              <Tab
                label="Summary"
                {...a11yProps(0)}
              />
              <Tab
                label="Documents"
                {...a11yProps(1)}
              />
              <Tab
                label="Comments"
                {...a11yProps(2)}
              />
              <Tab
                label="Logs"
                {...a11yProps(3)}
              />
            </Tabs>
          </Box>
          <CustomTabPanel
            value={value}
            index={0}
          >
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 310px)' }}>
              <Table sx={{ minWidth: { xs: 'auto', sm: 700 } }}>
                <TableBody>
                  <TableRow>
                    <TableCell>Assignee</TableCell>
                    <TableCell>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-fran-perez.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            Dilshad Taimoor
                          </Avatar>
                          <Typography
                            variant="caption"
                            marginRight={2}
                          >
                            Dilshad Taimoor
                          </Typography>
                          <Avatar
                            src=""
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            KL
                          </Avatar>
                          <Typography
                            variant="caption"
                            marginRight={2}
                          >
                            Kathy Leith
                          </Typography>
                          <ButtonBase>
                            <Avatar
                              src=""
                              sx={{
                                height: 24,
                                width: 24,
                                fontSize: 12,
                                fontWeight: 500,
                              }}
                            >
                              +5
                            </Avatar>
                          </ButtonBase>
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Collaborator(s)</TableCell>
                    <TableCell>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-anika-visser.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            Ali Amjad
                          </Avatar>
                          <Typography
                            variant="caption"
                            marginRight={2}
                          >
                            Ali Amjad
                          </Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell>
                      <SeverityPill color="info">request approval</SeverityPill>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Forecast start date</TableCell>
                    <TableCell>Oct 18</TableCell>
                    <TableCell>
                      <Typography
                        variant="caption"
                        color="error"
                      >
                        +1 Days
                      </Typography>

                      <IconButton>
                        <SvgIcon fontSize="small">
                          <FontAwesomeIcon icon={faInfoCircle} />
                        </SvgIcon>
                      </IconButton>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Forecast completion date</TableCell>
                    <TableCell>Dec 20</TableCell>
                    <TableCell>
                      <Typography
                        variant="caption"
                        color="error"
                      >
                        +4 Days
                      </Typography>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Actual start date</TableCell>
                    <TableCell>Oct 19</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Actual completion date</TableCell>
                    <TableCell>Dec 24</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Attachments</TableCell>
                    <TableCell>
                      <Button
                        size="small"
                        startIcon={
                          <SvgIcon>
                            <FontAwesomeIcon icon={faPaperclip} />
                          </SvgIcon>
                        }
                      >
                        5 Documents
                      </Button>
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <Typography
                variant="subtitle2"
                sx={{
                  color: (theme) => theme.palette.grey[500],
                  textTransform: 'uppercase',
                  my: 3,
                }}
              >
                Vendors
              </Typography>

              <Table sx={{ minWidth: { xs: 'auto', sm: 700 } }}>
                <TableBody>
                  <TableRow>
                    <TableCell>TMA Vendor</TableCell>
                    <TableCell>Siddiqui Sons</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>CME Vendor</TableCell>
                    <TableCell>Siddiqui Sons</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Design Vendor</TableCell>
                    <TableCell>Exponent</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Tower Supplier</TableCell>
                    <TableCell>Haris Co</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Vendor Location</TableCell>
                    <TableCell>Test110</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Scrollbar>
          </CustomTabPanel>
          <CustomTabPanel
            value={value}
            index={1}
          >
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 310px)' }}>
              <DocumentList
                count={itemsStore.itemsCount}
                items={itemsStore.items}
                onDelete={handleDelete}
                onFavorite={itemsStore.handleFavorite}
                onOpen={detailsDialog.handleOpen}
                onPageChange={itemsSearch.handlePageChange}
                onRowsPerPageChange={itemsSearch.handleRowsPerPageChange}
                page={itemsSearch.state.page}
                rowsPerPage={itemsSearch.state.rowsPerPage}
                view={view}
              />
            </Scrollbar>
          </CustomTabPanel>
          <CustomTabPanel
            value={value}
            index={2}
          >
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 310px)' }}>
              <Typography
                variant="subtitle2"
                sx={{
                  color: (theme) => theme.palette.grey[500],
                  mb: 3,
                  textTransform: 'uppercase',
                }}
              >
                today
              </Typography>
              <Stack
                alignItems="flex-start"
                direction="row"
                spacing={2}
              >
                <Avatar
                  component="a"
                  href="#"
                  src="/assets/avatars/avatar-jie-yan-song.png"
                />
                <Stack
                  spacing={1}
                  sx={{
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                    borderRadius: 1,
                    flexGrow: 1,
                    p: 2,
                  }}
                >
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Link
                      color="text.primary"
                      href="#"
                      variant="subtitle2"
                    >
                      Victor Plesoianu
                    </Link>
                    <Box sx={{ flexGrow: 1 }} />
                    <Typography
                      color="text.secondary"
                      variant="caption"
                    >
                      2 hours ago
                    </Typography>
                  </Stack>
                  <Typography variant="body2">
                    Hmm, honestly this looks nice but I would change the shadow though
                  </Typography>
                </Stack>
              </Stack>
              <Stack
                alignItems="flex-start"
                direction="row"
                spacing={2}
                mt={2}
              >
                <Avatar
                  component="a"
                  href="#"
                  src="/assets/avatars/avatar-anika-visser.png"
                />
                <Stack
                  spacing={1}
                  sx={{
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                    borderRadius: 1,
                    flexGrow: 1,
                    p: 2,
                  }}
                >
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Link
                      color="text.primary"
                      href="#"
                      variant="subtitle2"
                    >
                      Me
                    </Link>
                    <Box sx={{ flexGrow: 1 }} />
                    <Typography
                      color="text.secondary"
                      variant="caption"
                    >
                      2 hours ago
                    </Typography>
                  </Stack>
                  <Typography variant="body2">
                    Hmm, honestly this looks nice but I would change the shadow though
                  </Typography>
                </Stack>
              </Stack>
              <Stack
                alignItems="flex-start"
                direction="row"
                spacing={2}
                mt={2}
              >
                <Avatar
                  component="a"
                  href="#"
                  src="/assets/avatars/avatar-penjani-inyene.png"
                />
                <Stack
                  spacing={1}
                  sx={{
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                    borderRadius: 1,
                    flexGrow: 1,
                    p: 2,
                  }}
                >
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Link
                      color="text.primary"
                      href="#"
                      variant="subtitle2"
                    >
                      Victor Plesoianu
                    </Link>
                    <Box sx={{ flexGrow: 1 }} />
                    <Typography
                      color="text.secondary"
                      variant="caption"
                    >
                      2 hours ago
                    </Typography>
                  </Stack>
                  <Typography variant="body2">
                    Hmm, honestly this looks nice but I would change the shadow though
                  </Typography>
                </Stack>
              </Stack>
              <Typography
                variant="subtitle2"
                sx={{
                  color: (theme) => theme.palette.grey[500],
                  my: 3,
                  textTransform: 'uppercase',
                }}
              >
                Monday
              </Typography>
              <Stack
                alignItems="flex-start"
                direction="row"
                spacing={2}
              >
                <Avatar
                  component="a"
                  href="#"
                  src="/assets/avatars/avatar-iulia-albu.png"
                />
                <Stack
                  spacing={1}
                  sx={{
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
                    borderRadius: 1,
                    flexGrow: 1,
                    p: 2,
                  }}
                >
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                  >
                    <Link
                      color="text.primary"
                      href="#"
                      variant="subtitle2"
                    >
                      Victor Plesoianu
                    </Link>
                    <Box sx={{ flexGrow: 1 }} />
                    <Typography
                      color="text.secondary"
                      variant="caption"
                    >
                      2 hours ago
                    </Typography>
                  </Stack>
                  <Typography variant="body2">
                    Hmm, honestly this looks nice but I would change the shadow though
                  </Typography>
                </Stack>
              </Stack>

              <Stack
                alignItems="flex-start"
                direction="row"
                spacing={2}
                mt={3}
              >
                <Avatar
                  src="/assets/avatars/avatar-anika-visser.png"
                  sx={{
                    height: 40,
                    width: 40,
                  }}
                >
                  ME
                </Avatar>
                <Stack
                  spacing={3}
                  sx={{ flexGrow: 1 }}
                >
                  <TextField
                    fullWidth
                    multiline
                    placeholder="Type your Comment"
                    rows={3}
                    variant="outlined"
                  />
                  <Stack
                    alignItems="center"
                    direction="row"
                    justifyContent="space-between"
                    spacing={3}
                  >
                    <div>
                      <Button variant="contained">Send</Button>
                    </div>
                  </Stack>
                </Stack>
              </Stack>
            </Scrollbar>
          </CustomTabPanel>
          <CustomTabPanel
            value={value}
            index={3}
          >
            <Scrollbar>
              <Typography
                variant="subtitle2"
                sx={{
                  color: (theme) => theme.palette.grey[500],
                  mb: 3,
                }}
              >
                11/20/2023
              </Typography>
              <Table sx={{ minWidth: { xs: 'auto', sm: 700 } }}>
                <TableBody>
                  <TableRow>
                    <TableCell width="80%">Status change to Approved</TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-fran-perez.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            DT
                          </Avatar>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <FontAwesomeIcon icon={faClock} />
                            <Typography variant="caption">11:00 PM</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell width="80%">Added a comment</TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-carson-darrin.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            DT
                          </Avatar>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <FontAwesomeIcon icon={faClock} />
                            <Typography variant="caption">11:00 PM</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell width="80%">Status changed to ongoing</TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-alcides-antonio.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            DT
                          </Avatar>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <FontAwesomeIcon icon={faClock} />
                            <Typography variant="caption">11:00 PM</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <Typography
                variant="subtitle2"
                sx={{
                  color: (theme) => theme.palette.grey[500],
                  my: 3,
                }}
              >
                11/19/2023
              </Typography>
              <Table sx={{ minWidth: { xs: 'auto', sm: 700 } }}>
                <TableBody>
                  <TableRow>
                    <TableCell width="80%">Status change to Approved</TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-fran-perez.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            DT
                          </Avatar>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <FontAwesomeIcon icon={faClock} />
                            <Typography variant="caption">11:00 PM</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell width="80%">Added a comment</TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-carson-darrin.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            DT
                          </Avatar>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <FontAwesomeIcon icon={faClock} />
                            <Typography variant="caption">11:00 PM</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell width="80%">Status changed to ongoing</TableCell>
                    <TableCell sx={{ textAlign: 'right' }}>
                      <Stack
                        direction="row"
                        gap={2}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <Avatar
                            src="/assets/avatars/avatar-alcides-antonio.png"
                            sx={{
                              height: 24,
                              width: 24,
                              fontSize: 12,
                              fontWeight: 500,
                            }}
                          >
                            DT
                          </Avatar>
                          <Stack
                            direction="row"
                            alignItems="center"
                            gap={1}
                          >
                            <FontAwesomeIcon icon={faClock} />
                            <Typography variant="caption">11:00 PM</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Scrollbar>
          </CustomTabPanel>
        </Stack>
      </div>
    </Drawer>
  );
};
