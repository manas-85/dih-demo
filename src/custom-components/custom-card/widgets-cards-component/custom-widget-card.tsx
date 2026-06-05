import React from 'react';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
    Card,
    CardContent,
    Stack,
    Avatar,
    SvgIcon,
    Typography,
    Skeleton,
    styled,
    Badge,
    Theme,
} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {IconProp} from '@fortawesome/fontawesome-svg-core';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import {boolean, number} from "yup";
// import {Theme} from "@mui/material/styles/createTheme";

export interface StyledBadgeProps {
    bgColor?: string;
}

type BackgroundColorType = 'inherit.main' | 'primary.main' | string | ((theme: Theme) => string);

export interface CustomWidgetCardProps {
    widgetSize?: 'small' | 'large',
    cardHeight?: number | string,
    cardBackgroundColor?: BackgroundColorType,
    showBadge?: boolean,
    badgeColor?: string,
    showAvatarLeft?: boolean,
    showAvatarRight?: boolean,
    avatarColor?:
        | ((theme: Theme) => string)
        | 'disabled.main'
        | 'action.main'
        | 'inherit.main'
        | 'primary.main'
        | 'secondary.main'
        | 'error.main'
        | 'info.main'
        | 'success.main'
        | 'warning.main'
        | '#FFFFFF'
        | string,
    avatarIcon?: IconProp,
    avatarIconHeight?: number,
    avatarIconWidth?: number,
    iconColor?: 'primary.contrastText' | string | 'primary.main' | ((theme: Theme) => string),
    showTitleAndValue?: boolean,
    showTitle?: boolean,
    title?: string,
    titleColor?: 'text.secondary' | string | ((theme: Theme) => string),
    showAmount?: boolean,
    amount?: string,
    amountColor?: 'inherit.main' | string | ((theme: Theme) => string),
    showOnlyContent?: boolean,
    content?: React.ReactElement<any> | React.ReactNode,
    showCardContent?: boolean,
    cardContent?: React.ReactElement<any> | React.ReactNode,
    spacingPadding?: number,
    clickable?: boolean,
    onClick?: () => void,
    selected?: boolean,
    borderColor?: string
}

export const CustomWidgetCard: React.FC<CustomWidgetCardProps> = ({
                                                                      widgetSize = 'large',
                                                                      cardHeight = '118px',
                                                                      cardBackgroundColor = 'inherit.main',
                                                                      showBadge = false,
                                                                      badgeColor = '#2ED61E',
                                                                      showAvatarLeft = false,
                                                                      showAvatarRight = false,
                                                                      avatarColor = '#FFFFFF',
                                                                      avatarIcon,
                                                                      avatarIconHeight = 24,
                                                                      avatarIconWidth = 24,
                                                                      iconColor = 'primary.contrastText',
                                                                      showTitleAndValue = false,
                                                                      showTitle = true,
                                                                      title,
                                                                      titleColor = 'text.secondary',
                                                                      showAmount = true,
                                                                      amount,
                                                                      amountColor = 'inherit.main',
                                                                      showOnlyContent = false,
                                                                      content,
                                                                      showCardContent = false,
                                                                      cardContent,
                                                                      spacingPadding = 0,
                                                                      clickable = false,
                                                                      onClick,
                                                                      selected = false,
                                                                      borderColor = 'primary.main'
                                                                  }) => {
    const loading = useLoadingDelay(1000);
    const StyledBadge = styled(Badge)<StyledBadgeProps>(({theme, bgColor}) => ({
        '& .MuiBadge-badge': {
            backgroundColor: bgColor || theme.palette.primary.main,
            color: bgColor || theme.palette.primary.contrastText,
            boxShadow: `0 0 0 2px ${theme.palette.background.paper}`,
        },
        '@keyframes ripple': {
            '0%': {
                transform: 'scale(.8)',
                opacity: 1,
            },
            '100%': {
                transform: 'scale(2.4)',
                opacity: 0,
            },
        },
    }));

    const theme = useTheme();
    const resolvedAvatarColor = typeof avatarColor === 'function' ? avatarColor(theme) : avatarColor;
    const resolvedTitleColor = typeof titleColor === 'function' ? titleColor(theme) : titleColor;
    const resolvedAmountColor = typeof amountColor === 'function' ? amountColor(theme) : amountColor;
    const resolvedIconColor = typeof iconColor === 'function' ? iconColor(theme) : iconColor;

    return (
        
        
        <Card 
            onClick={onClick} 
            sx={{ 
                cursor: clickable ? 'pointer' : 'default',
            }}
        >
            
            
            {!showOnlyContent && (
                <>
                    {!showCardContent && (
                        <>
                            {loading ? (
                                <Skeleton
                                    animation="wave"
                                    variant="rounded"
                                    height={cardHeight}
                                    width="100%"
                                />
                            ) : (
                                <Stack
                                    alignItems="center"
                                    direction="row"
                                    height={cardHeight}
                                    bgcolor={cardBackgroundColor}
                                    p={2 + spacingPadding}
                                    spacing={2}
                                    borderRadius={'20px'}
                                    sx={{
                                        border: selected ? '2px solid' : '2px solid transparent',
                                        borderColor: selected ? borderColor : 'transparent'
                                    }}      
                                >
                                    {showAvatarLeft && showBadge && (
                                        <StyledBadge
                                            bgColor={badgeColor}
                                            overlap="circular"
                                            anchorOrigin={{vertical: 'top', horizontal: 'right'}}
                                            variant="dot"
                                        >
                                            <Avatar
                                                sx={{
                                                    border: showBadge ? '1px dotted' : '0px Transparent',
                                                    borderColor: (theme) =>
                                                        theme.palette.mode === 'dark' ? 'neutral.700' : 'primary.light',
                                                    backgroundColor: resolvedAvatarColor,
                                                    color: resolvedIconColor,
                                                    height: 48,
                                                    width: 48,
                                                    // boxShadow: 2,
                                                }}
                                            >
                                                <SvgIcon sx={{height: avatarIconHeight, width: avatarIconWidth}}>
                                                    {avatarIcon && <FontAwesomeIcon icon={avatarIcon}/>}
                                                </SvgIcon>
                                            </Avatar>
                                        </StyledBadge>
                                    )}
                                    {showAvatarLeft && !showBadge && (
                                        <Avatar
                                            sx={{
                                                backgroundColor: avatarColor,
                                                color: resolvedIconColor,
                                                height: 48,
                                                width: 48,
                                            }}
                                        >
                                            <SvgIcon sx={{height: avatarIconHeight, width: avatarIconWidth}}>
                                                {avatarIcon && <FontAwesomeIcon icon={avatarIcon}/>}
                                            </SvgIcon>
                                        </Avatar>
                                    )}
                                    {showTitleAndValue && (
                                        <Stack
                                            spacing={0 + spacingPadding}
                                            sx={{flexGrow: 1}}
                                        >
                                            {showTitle && (
                                                <Typography
                                                    color={resolvedTitleColor}
                                                    variant="overline"
                                                    sx={{lineHeight: '1.5'}}
                                                >
                                                    {title}
                                                </Typography>
                                            )}
                                            {showAmount && (
                                                <Typography
                                                    variant="h5"
                                                    color={resolvedAmountColor}
                                                    sx={{fontWeight: 600}}
                                                >
                                                    {amount}
                                                </Typography>
                                            )}
                                        </Stack>
                                    )}
                                    {showAvatarRight && (
                                        <Avatar
                                            sx={{
                                                backgroundColor: avatarColor,
                                                color: resolvedIconColor,
                                                height: 48,
                                                width: 48,
                                            }}
                                        >
                                            <SvgIcon sx={{height: avatarIconHeight, width: avatarIconWidth}}>
                                                {avatarIcon && <FontAwesomeIcon icon={avatarIcon}/>}
                                            </SvgIcon>
                                        </Avatar>
                                    )}
                                </Stack>
                            )}
                        </>
                    )}
                    {showCardContent && (
                        <Stack
                            spacing={1}
                            px={2}
                            alignItems="center"
                            direction="row"
                            justifyContent={showCardContent ? 'space-between' : 'normal'}
                        >
                            {!showTitleAndValue && showTitle && widgetSize === 'large' && (
                                <Stack>
                                    <Typography
                                        color="text.secondary"
                                        variant="overline"
                                        mb={showCardContent && !showAmount ? 3.5 : showAmount ? 0 : 0}
                                        sx={{lineHeight: '1.5'}}
                                    >
                                        {title}
                                    </Typography>
                                    {showAmount && <Typography variant="h5">{amount}</Typography>}
                                </Stack>
                            )}
                            <Stack
                                alignItems="center"
                                justifyContent="center"
                                direction="row"
                                sx={{mx: widgetSize !== 'large' ? 'auto' : undefined}}
                            >
                                {cardContent}
                            </Stack>
                        </Stack>
                    )}
                </>
            )}

            {showOnlyContent && (
                <CardContent
                    sx={{
                        height: cardHeight,
                        '&.MuiCardContent-root': {
                            padding: '0px',
                            paddingTop: '0px !important',
                        },
                    }}
                >
                    {loading ? (
                        <Skeleton
                            animation="wave"
                            variant="rounded"
                            sx={{minWidth: '250px', minHeight: '110px'}}
                        />
                    ) : (
                        <Stack
                            bgcolor={cardBackgroundColor}
                            // alignItems="center"
                            justifyContent="center"
                            direction="row"
                        >
                            {content}
                        </Stack>
                    )}
                </CardContent>
            )}
        </Card>
    );
};
