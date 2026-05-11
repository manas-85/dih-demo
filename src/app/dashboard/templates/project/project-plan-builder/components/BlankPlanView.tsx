'use client';

import React from 'react';
import Grid from '@mui/material/Unstable_Grid2';
import { BlankPlanLeftEditor } from './BlankPlanLeftEditor';
import { BlankPlanRightPanels } from './BlankPlanRightPanels';
import type { BlankPlanContext } from './BlankPlanTypes';

interface BlankPlanViewProps { context: BlankPlanContext; }

export function BlankPlanView({ context }: BlankPlanViewProps) {
  return (
    <Grid container>
      <BlankPlanLeftEditor context={context} />
      <BlankPlanRightPanels context={context} />
    </Grid>
  );
}
