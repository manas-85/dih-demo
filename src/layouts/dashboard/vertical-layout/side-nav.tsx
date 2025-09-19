import {FC, useEffect, useMemo, useState} from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiDrawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import {Theme, useTheme, CSSObject, styled} from '@mui/material/styles';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {LogoSymbol} from 'ui';
import {Scrollbar} from 'src/components/scrollbar';
import {usePathname} from 'src/lib/hooks/use-pathname';
import type {NavColor} from 'src/types/settings';
import StarIcon from '@mui/icons-material/Star';
import type {Section} from '../config';
import {SideNavSection} from './side-nav-section';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import {yellow} from '@mui/material/colors';
import React from 'react';
import {faArrowLeft, faBarsSort, faGear} from '@fortawesome/pro-light-svg-icons';
import {useUI} from 'src/lib/hooks/use-ui';
import {paths} from 'src/paths';
import useMediaQuery from '@mui/material/useMediaQuery';
import {
    IconButton,
    InputAdornment,
    List,
    ListItem,
    OutlinedInput,
    Typography,
} from '@mui/material';
import Link from 'next/link';
import {Roles} from 'src/providers/auth/jwt/auth-context';
import {useAuth} from 'src/lib/hooks/use-auth';

const SIDE_NAV_WIDTH = 280;

const useCssVars = (color: NavColor): Record<string, string> => {
    const theme = useTheme();

    return useMemo((): Record<string, string> => {
        switch (color) {
            case 'blend-in':
                if (theme.palette.mode === 'dark') {
                    return {
                        '--nav-bg': theme.palette.background.default,
                        '--nav-color': theme.palette.neutral[100],
                        '--nav-border-color': theme.palette.neutral[700],
                        '--nav-logo-border': theme.palette.neutral[700],
                        '--nav-section-title-color': theme.palette.neutral[400],
                        '--nav-item-color': theme.palette.neutral[400],
                        '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-color': theme.palette.common.white,
                        '--nav-item-disabled-color': theme.palette.neutral[600],
                        '--nav-item-icon-color': theme.palette.neutral[500],
                        '--nav-item-icon-active-color': theme.palette.primary.main,
                        '--nav-item-icon-disabled-color': theme.palette.neutral[700],
                        '--nav-item-chevron-color': theme.palette.neutral[200],
                        '--nav-scrollbar-color': theme.palette.neutral[400],
                        '--nav-logo-color': 'brightness(100)',
                    };
                } else {
                    return {
                        '--nav-bg': theme.palette.common.white,
                        '--nav-color': theme.palette.text.primary,
                        '--nav-border-color': theme.palette.neutral[100],
                        '--nav-logo-border': theme.palette.neutral[100],
                        '--nav-section-title-color': theme.palette.neutral[400],
                        '--nav-item-color': theme.palette.text.secondary,
                        '--nav-item-hover-bg': theme.palette.action.hover,
                        '--nav-item-active-bg': theme.palette.action.selected,
                        '--nav-item-active-color': theme.palette.text.primary,
                        '--nav-item-disabled-color': theme.palette.neutral[400],
                        '--nav-item-icon-color': theme.palette.neutral[400],
                        '--nav-item-icon-active-color': theme.palette.primary.main,
                        '--nav-item-icon-disabled-color': theme.palette.neutral[400],
                        '--nav-item-chevron-color': theme.palette.neutral[400],
                        '--nav-scrollbar-color': theme.palette.neutral[900],
                        '--nav-logo-color': 'brightness(0)',
                    };
                }

            case 'discrete':
                if (theme.palette.mode === 'dark') {
                    return {
                        '--nav-bg': theme.palette.neutral[900],
                        '--nav-color': theme.palette.neutral[100],
                        '--nav-border-color': theme.palette.neutral[700],
                        '--nav-logo-border': theme.palette.neutral[700],
                        '--nav-section-title-color': theme.palette.neutral[400],
                        '--nav-item-color': theme.palette.neutral[400],
                        '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-color': theme.palette.common.white,
                        '--nav-item-disabled-color': theme.palette.neutral[600],
                        '--nav-item-icon-color': theme.palette.neutral[500],
                        '--nav-item-icon-active-color': theme.palette.primary.main,
                        '--nav-item-icon-disabled-color': theme.palette.neutral[700],
                        '--nav-item-chevron-color': theme.palette.neutral[200],
                        '--nav-scrollbar-color': theme.palette.neutral[400],
                        '--nav-logo-color': 'brightness(100)',
                    };
                } else {
                    return {
                        '--nav-bg': theme.palette.neutral[50],
                        '--nav-color': theme.palette.text.primary,
                        '--nav-border-color': theme.palette.divider,
                        '--nav-logo-border': theme.palette.neutral[200],
                        '--nav-section-title-color': theme.palette.neutral[500],
                        '--nav-item-color': theme.palette.neutral[500],
                        '--nav-item-hover-bg': theme.palette.action.hover,
                        '--nav-item-active-bg': theme.palette.action.selected,
                        '--nav-item-active-color': theme.palette.text.primary,
                        '--nav-item-disabled-color': theme.palette.neutral[400],
                        '--nav-item-icon-color': theme.palette.neutral[400],
                        '--nav-item-icon-active-color': theme.palette.primary.main,
                        '--nav-item-icon-disabled-color': theme.palette.neutral[400],
                        '--nav-item-chevron-color': theme.palette.neutral[400],
                        '--nav-scrollbar-color': theme.palette.neutral[900],
                        '--nav-logo-color': 'brightness(0)',
                    };
                }

            case 'evident':
                if (theme.palette.mode === 'dark') {
                    return {
                        '--nav-bg': theme.palette.neutral[800],
                        '--nav-color': theme.palette.common.white,
                        '--nav-border-color': 'transparent',
                        '--nav-logo-border': theme.palette.neutral[700],
                        '--nav-section-title-color': theme.palette.neutral[400],
                        '--nav-item-color': theme.palette.neutral[400],
                        '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-color': theme.palette.common.white,
                        '--nav-item-disabled-color': theme.palette.neutral[500],
                        '--nav-item-icon-color': theme.palette.neutral[400],
                        '--nav-item-icon-active-color': theme.palette.primary.main,
                        '--nav-item-icon-disabled-color': theme.palette.neutral[500],
                        '--nav-item-chevron-color': theme.palette.neutral[200],
                        '--nav-scrollbar-color': theme.palette.neutral[400],
                        '--nav-logo-color': 'brightness(100)',
                    };
                } else {
                    return {
                        '--nav-bg': theme.palette.neutral[800],
                        '--nav-color': theme.palette.common.white,
                        '--nav-border-color': 'transparent',
                        '--nav-logo-border': theme.palette.neutral[700],
                        '--nav-section-title-color': theme.palette.neutral[400],
                        '--nav-item-color': theme.palette.neutral[400],
                        '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-bg': 'rgba(255, 255, 255, 0.04)',
                        '--nav-item-active-color': theme.palette.common.white,
                        '--nav-item-disabled-color': theme.palette.neutral[500],
                        '--nav-item-icon-color': theme.palette.neutral[400],
                        '--nav-item-icon-active-color': theme.palette.primary.main,
                        '--nav-item-icon-disabled-color': theme.palette.neutral[500],
                        '--nav-item-chevron-color': theme.palette.neutral[200],
                        '--nav-scrollbar-color': theme.palette.neutral[400],
                        '--nav-logo-color': 'brightness(100)',
                    };
                }

            default:
                return {};
        }
    }, [theme, color]);
};

const openedMixin = (theme: Theme): CSSObject => ({
    width: SIDE_NAV_WIDTH,
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
    }),
    overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
    transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: 'hidden',
    width: `calc(${theme.spacing(7)} + 1px)`,
    [theme.breakpoints.up('sm')]: {
        width: `calc(${theme.spacing(8)} + 1px)`,
    },
});

interface SideNavProps {
    color?: NavColor;
    sections?: Section[];
    userSystemAdmin?: boolean;
    open: boolean;
    hovered: boolean;
    handleDrawerToggle: () => void;
    handleHoverToggle: () => void;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
}

const Drawer = styled(MuiDrawer, {shouldForwardProp: (prop) => prop !== 'open'})(
    ({theme, open}) => ({
        width: SIDE_NAV_WIDTH,
        flexShrink: 0,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
        ...(open && {
            ...openedMixin(theme),
            '& .MuiDrawer-paper': openedMixin(theme),
        }),
        ...(!open && {
            ...closedMixin(theme),
            '& .MuiDrawer-paper': closedMixin(theme),
        }),
    })
);

const ToggleNavButton = styled(Button)(
    ({theme}) => `
  background-color: transparent;
  color: ${theme.palette.common.black};
  cursor: pointer;
  border: none;
  position: absolute;
  right: 0;
  svg {
    transition: all 150ms ease;
  }

  &:hover {
    background-color: transparent;
    svg {
      color: ${theme.palette.grey[600]};
    }
  }
  `
);

const ToggleIconButton = styled(Button)(
    ({theme}) => `
  background-color: transparent;
  cursor: pointer;
  border: none;
  position: absolute;
  right: 0;
  width: 100%;
  padding: ${theme.spacing(1)};
  svg {
    transition: all 150ms ease;
  }

  &:hover {
    background-color: transparent;
    svg {
      path {
        fill: ${theme.palette.primary.dark};
      }
    }
  }
  `
);
const projectListItems = [
    '5G RAN Deployment',
    'Asset Audit',
    'Power System Upgrade',
    'Built to Suit Towers',
];
const locationListItems = ['FL04A', 'SC105E', 'GA01A', 'AL102E', 'SC100B'];
export const SideNav: FC<SideNavProps> = (props) => {
    const {
        color = 'evident',
        userSystemAdmin,
        sections = [],
        open,
        hovered,
        handleDrawerToggle,
        handleHoverToggle,
        onMouseEnter,
        onMouseLeave,
    } = props;
    const pathname = usePathname();
    const theme = useTheme();
    const macSize = useMediaQuery(theme.breakpoints.down(1601));
    const cssVars = useCssVars(color);
    const {changeMenu, toggleMenu} = useUI();
    const [navMenu, setNavMenu] = useState<Boolean>(false);
    const {openDrawer, toggleDrawer} = useUI();
    const [drawerState, setDrawerState] = useState<Boolean>(true);
    const [projectSearch, setProjectSearch] = useState('');
    const [locationSearch, setLocationSearch] = useState('');
    const {role} = useAuth();
    const isManager = useMemo(() => role === Roles.MANAGER, [role]);

    useEffect(() => {
        const storedValue = localStorage.getItem('changeMenu');
        setNavMenu(storedValue ? JSON.parse(storedValue) : false);

        const storedDrawerValue = localStorage.getItem('openDrawer');
        setDrawerState(storedDrawerValue ? JSON.parse(storedDrawerValue) : false);
    }, [navMenu, drawerState]);

    const setLocalStorage = () => {
        localStorage.setItem('changeMenu', JSON.stringify(!navMenu));
        setNavMenu(!navMenu);
    };

    const setMenuState = () => {
        localStorage.setItem('openDrawer', JSON.stringify(!drawerState));
        setDrawerState(!drawerState);
        console.log('function ', drawerState);
    };

    const [toggleButton, setToggleButton] = useState(true);

    // this function handle project search change
    const handleProjectSearchChange = (event: any) => {
        setProjectSearch(event.target.value);
    };

    // this function handle location search change
    const handleLocationSearchChange = (event: any) => {
        setLocationSearch(event.target.value);
    };

    // filter projectListItems based on projectSearch
    const projectFilteredItems = projectListItems.filter((item) =>
        item.toLowerCase().includes(projectSearch.toLowerCase())
    );

    // filter locationListItems based on locationsaecrh
    const locationFilteredItems = locationListItems.filter((item) =>
        item.toLowerCase().includes(locationSearch.toLowerCase())
    );
    return (
        <Drawer
            open={openDrawer || hovered}
            anchor="left"
            PaperProps={{
                sx: {
                    ...cssVars,
                    backgroundColor: 'var(--nav-bg)',
                    borderRightColor: 'var(--nav-border-color)',
                    borderRightStyle: 'solid',
                    borderRightWidth: 1,
                    color: 'var(--nav-color)',
                    width: SIDE_NAV_WIDTH,
                    nav: {
                        paddingLeft: (theme) => (openDrawer || hovered ? theme.spacing(2) : theme.spacing(1)),
                        paddingRight: (theme) => (openDrawer || hovered ? theme.spacing(2) : theme.spacing(1)),
                    },
                    '& ul li .MuiButtonBase-root': {
                        width: openDrawer || hovered ? '100%' : 44,
                        paddingLeft: (theme) =>
                            openDrawer || hovered ? theme.spacing(2) : theme.spacing(1.64),
                        '& .MuiBox-root:nth-child(2)': {
                            opacity: openDrawer || hovered ? 1 : 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        },
                    },
                    '& .MuiCollapse-root': {
                        opacity: openDrawer || hovered ? 1 : 0,
                        pointerEvents: openDrawer || hovered ? 'auto' : 'none',
                    },
                    '& .MuiBox-root:nth-child(3)': {
                        opacity: openDrawer || hovered ? 1 : 0,
                        pointerEvents: openDrawer || hovered ? 'auto' : 'none',
                    },
                    '& ul li.MuiBox-root': {
                        opacity: openDrawer || hovered ? 1 : 0,
                        pointerEvents: openDrawer || hovered ? 'auto' : 'none',
                    },
                },
            }}
            variant="permanent"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <Stack
                alignItems="center"
                direction="row"
                spacing={2}
                sx={{p: 2.5}}
                minHeight="74px"
            >
                {openDrawer || hovered ? (
                    <>
                        <Box
                            sx={{
                                filter: 'var(--nav-logo-color)',
                                display: 'inline-flex',
                                width: 98,
                            }}
                        >
                            <img
                                src="/assets/logos/netcom-logo-white.svg"
                                width="100%"
                            />
                        </Box>
                        <ToggleNavButton
                            disabled={macSize ? true : false}
                            onClick={() => {
                                toggleDrawer();
                                setMenuState();
                            }}
                        >
                            <FontAwesomeIcon
                                fontSize="large"
                                color="var(--nav-item-chevron-color)"
                                icon={faBarsSort}
                            />
                        </ToggleNavButton>
                    </>
                ) : (
                    <>
                        <ToggleNavButton
                            onClick={() => {
                                toggleDrawer();
                                setMenuState();
                            }}
                        >
                            <FontAwesomeIcon
                                fontSize="large"
                                color="var(--nav-item-chevron-color)"
                                icon={faBarsSort}
                            />
                        </ToggleNavButton>
                    </>
                )}
            </Stack>
            <Scrollbar
                sx={{
                    height: '100%',
                    overflowX: 'hidden',
                    '& .simplebar-content': {
                        height: '100%',
                    },
                    '& .simplebar-scrollbar:before': {
                        background: 'var(--nav-scrollbar-color)',
                    },
                }}
            >
                <Stack sx={{height: 'calc(100%)'}}>
                    <Stack
                        component="nav"
                        spacing={2}
                        sx={{
                            flexGrow: 1,
                            px: 2,
                        }}
                    >
                        {changeMenu && (
                            <>
                                {(openDrawer || hovered) && (
                                    <Box
                                        display="flex"
                                        alignItems="center"
                                    >
                                        <IconButton
                                            onClick={() => {
                                                toggleMenu();
                                                setLocalStorage();
                                            }}
                                            sx={{
                                                color: 'var(--nav-section-title-color)',
                                                mr: 1,
                                            }}
                                        >
                                            <FontAwesomeIcon
                                                fontSize={18}
                                                icon={faArrowLeft}
                                            />
                                        </IconButton>
                                        <Typography
                                            variant="h6"
                                            color="var(--nav-section-title-color)"
                                            display="inline-flex"
                                        >
                                            Admin Console
                                        </Typography>
                                    </Box>
                                )}
                            </>
                        )}
                        {sections.map((section, index) => (
                            <SideNavSection
                                items={section.items}
                                key={index}
                                pathname={pathname}
                                subheader={section.subheader}
                                drawerOpen={open}
                                handleHoverToggle={handleHoverToggle}
                            />
                        ))}
                        {!changeMenu && (
                            <>
                                {openDrawer || hovered ? (
                                    <Box>
                                        <Stack
                                            flexDirection={'row'}
                                            gap={1}
                                        >
                                            <StarIcon
                                                sx={{
                                                    color: yellow[800],
                                                    '& .MuiSvgIcon-root': {fontSize: 24},
                                                }}
                                            />
                                            <Typography
                                                variant="overline"
                                                color="var(--nav-section-title-color)"
                                            >
                                                Favorites
                                            </Typography>
                                        </Stack>
                                        <Box
                                            sx={{
                                                backgroundColor: 'var(--nav-item-active-bg)',
                                                borderRadius: '12px',
                                                padding: 1,
                                                mt: 2,
                                            }}
                                        >
                                            <Button
                                                variant={toggleButton ? 'contained' : 'text'}
                                                size="small"
                                                sx={{
                                                    width: 'calc(50% - 4px)',
                                                    color: toggleButton ? 'common.white' : 'var(--nav-section-title-color)',
                                                }}
                                                onClick={() => setToggleButton(!toggleButton)}
                                            >
                                                Projects
                                            </Button>
                                            <Button
                                                size="small"
                                                sx={{
                                                    ml: 1,
                                                    width: 'calc(50% - 4px)',
                                                    color: toggleButton ? 'var(--nav-section-title-color)' : 'common.white',
                                                }}
                                                variant={toggleButton ? 'text' : 'contained'}
                                                onClick={() => setToggleButton(!toggleButton)}
                                            >
                                                Locations
                                            </Button>
                                        </Box>
                                        <OutlinedInput
                                            sx={{
                                                my: 1,
                                                color: (theme) =>
                                                    theme.palette.mode === 'light' && color === 'evident'
                                                        ? 'common.white'
                                                        : null,
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: (theme) =>
                                                        theme.palette.mode === 'light' && color === 'evident'
                                                            ? 'var(--nav-item-active-bg)'
                                                            : null,
                                                },
                                            }}
                                            defaultValue=""
                                            fullWidth
                                            inputProps={{
                                                sx: {py: '8px', px: '12px', borderRadius: '12px'},
                                            }}
                                            placeholder={toggleButton ? 'Search Projects' : 'Search Locations'}
                                            startAdornment={
                                                <InputAdornment position="start">
                                                    <SvgIcon>
                                                        <SearchMdIcon/>
                                                    </SvgIcon>
                                                </InputAdornment>
                                            }
                                            onChange={
                                                toggleButton ? handleProjectSearchChange : handleLocationSearchChange
                                            }
                                            value={toggleButton ? projectSearch : locationSearch}
                                        />
                                        <Scrollbar>
                                            {toggleButton ? (
                                                <>
                                                    <List
                                                        sx={{
                                                            '& .MuiListItem-root': {p: '4px'},
                                                            '& .MuiListItem-root a': {
                                                                color: 'var(--nav-section-title-color)',
                                                                fontSize: '13px',
                                                                textDecoration: 'none',
                                                                fontWeight: '500',
                                                            },
                                                            '& .MuiListItem-root a:hover': {
                                                                textDecoration: 'underline',
                                                            },
                                                        }}
                                                    >
                                                        {projectFilteredItems.map((item, index) => (
                                                            <ListItem key={index}>
                                                                <Link
                                                                    href={paths.dashboard.myprojects.summary.index}>{item}</Link>
                                                            </ListItem>
                                                        ))}
                                                    </List>
                                                    <Box
                                                        sx={{
                                                            a: {
                                                                color: '#6C737F',
                                                                fontSize: '13px',
                                                                textDecoration: 'none',
                                                                fontWeight: '500',
                                                                padding: '0 4px',
                                                            },
                                                            'a:hover': {
                                                                textDecoration: 'underline',
                                                            },
                                                        }}
                                                    >
                                                        {/* <Link href={paths.dashboard.myprojects.summary.index}>See more</Link> */}
                                                    </Box>
                                                </>
                                            ) : (
                                                <List
                                                    sx={{
                                                        '& .MuiListItem-root': {p: '4px'},
                                                        '& .MuiListItem-root a': {
                                                            color: 'var(--nav-section-title-color)',
                                                            fontSize: '13px',
                                                            textDecoration: 'none',
                                                            fontWeight: '500',
                                                        },
                                                        '& .MuiListItem-root a:hover': {
                                                            textDecoration: 'underline',
                                                        },
                                                    }}
                                                >
                                                    {locationFilteredItems.map((item, index) => (
                                                        <ListItem key={index}>
                                                            <Link
                                                                href={paths.dashboard.locations.summary.index}>{item}</Link>
                                                        </ListItem>
                                                    ))}
                                                </List>
                                            )}
                                        </Scrollbar>
                                    </Box>
                                ) : (
                                    <Box>
                                        <Stack
                                            flexDirection={'row'}
                                            gap={1}
                                            justifyContent={'center'}
                                        >
                                            <StarIcon
                                                sx={{
                                                    color: yellow[800],
                                                    '& .MuiSvgIcon-root': {fontSize: 24},
                                                }}
                                            />
                                        </Stack>
                                    </Box>
                                )}
                            </>
                        )}
                    </Stack>
                    {openDrawer || hovered ? (
                        <Box sx={{p: 3}}>
                            <Stack>
                                {!changeMenu && isManager && userSystemAdmin && (
                                    <Button
                                        onClick={() => {
                                            toggleMenu();
                                            setLocalStorage();
                                        }}
                                        component="a"
                                        fullWidth
                                        startIcon={<FontAwesomeIcon icon={faGear}/>}
                                        target="_blank"
                                        variant="outlined"
                                    >
                                        Admin Console
                                    </Button>
                                )}
                                <div style={{textAlign: 'center', marginBottom: '-10px', marginTop: '10px'}}>
                                    <p
                                        style={{
                                            color: 'var(--nav-item-color)',
                                            marginBottom: '4px',
                                            fontSize: '14px',
                                            fontWeight: '400',
                                        }}
                                    >
                                        Powered By
                                    </p>
                                    <Box
                                        sx={{
                                            display: 'inline-flex',
                                            height: 23,
                                        }}
                                    >
                                        <img src="/assets/augment-logo/augment-logo.svg" alt="Augment Logo"/>
                                    </Box>
                                </div>
                            </Stack>
                        </Box>
                    ) : (
                        <Box sx={{p: 1.5}}>
                            <Stack>
                                {!changeMenu && isManager && userSystemAdmin && (
                                    <Button
                                        onClick={() => {
                                            toggleMenu();
                                            setLocalStorage();
                                        }}
                                        sx={{
                                            minWidth: '40px',
                                            '& .MuiButton-startIcon': {
                                                margin: 0,
                                            },
                                        }}
                                        component="a"
                                        startIcon={<FontAwesomeIcon icon={faGear}/>}
                                        target="_blank"
                                        variant="outlined"
                                    ></Button>
                                )}
                                <div style={{textAlign: 'center', marginBottom: '-10px', marginTop: '10px'}}>
                                    <Box
                                        sx={{
                                            display: 'inline-flex',
                                            height: 23,
                                            width: '100%',
                                        }}
                                    >
                                        <LogoSymbol/>
                                    </Box>
                                </div>
                            </Stack>
                        </Box>
                    )}
                </Stack>
            </Scrollbar>
        </Drawer>
    );
};
