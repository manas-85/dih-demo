import React from 'react';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import {
  faFileCircleQuestion,
  faCircleCheck,
  faListCheck,
  faClock,
} from '@fortawesome/pro-light-svg-icons';

interface TicketWidgetCardsProps {
  macSize: boolean;
  laptopSize: boolean;
}

export const TicketWidgetCards = ({ macSize, laptopSize }: TicketWidgetCardsProps) => {
  const widgetSize = macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large';

  return (
    <Stack pb={2}>
      <Grid container columnSpacing={2} rowSpacing={0}>
        <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
          <CustomWidgetCard
            widgetSize={widgetSize}
            showTitleAndValue={true}
            showAmount={true}
            title='Not Started'
            amount='08'
            avatarIcon={faListCheck}
            showAvatarLeft={true}
            cardHeight='88px'
            avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white')}
            avatarIconHeight={30}
            avatarIconWidth={30}
            iconColor='primary.main'
            showCardContent={false}
          />
        </Grid>

        <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
          <CustomWidgetCard
            widgetSize={widgetSize}
            showAvatarLeft={true}
            avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white')}
            avatarIcon={faClock}
            avatarIconHeight={30}
            avatarIconWidth={30}
            iconColor='primary.main'
            showTitleAndValue={true}
            showCardContent={false}
            title='In Progress'
            showAmount={true}
            amount='11'
            cardHeight='88px'
          />
        </Grid>

        <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
          <CustomWidgetCard
            widgetSize={widgetSize}
            showAvatarLeft={true}
            avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white')}
            avatarIcon={faFileCircleQuestion}
            avatarIconHeight={30}
            avatarIconWidth={30}
            iconColor='primary.main'
            showTitleAndValue={true}
            showCardContent={false}
            title='Pending Review'
            showAmount={true}
            amount='10'
            cardHeight='88px'
          />
        </Grid>

        <Grid xs={12} md={6} lg={3} xl={3} sx={{ mb: 0, flex: '0 0 auto' }}>
          <CustomWidgetCard
            widgetSize={widgetSize}
            showAvatarLeft={true}
            avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white')}
            avatarIcon={faCircleCheck}
            avatarIconHeight={30}
            avatarIconWidth={30}
            iconColor='primary.main'
            showTitleAndValue={true}
            showCardContent={false}
            title='Closed'
            showAmount={true}
            amount='12'
            cardHeight='88px'
          />
        </Grid>
      </Grid>
    </Stack>
  );
};
