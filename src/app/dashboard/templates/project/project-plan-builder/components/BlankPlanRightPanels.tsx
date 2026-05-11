'use client';

import React from 'react';
import { RightSettingsPanel } from './RightSettingsPanel';
import { TemplateSettingsPanel } from './TemplateSettingsPanel';
import { SectionSettingsPanel } from './SectionSettingsPanel';
import { TaskSettingsPanel } from './TaskSettingsPanel';
import { FieldSettingsPanel } from './FieldSettingsPanel';
import type { BlankPlanContext } from './BlankPlanTypes';

interface BlankPlanRightPanelsProps { context: BlankPlanContext; }

export function BlankPlanRightPanels({ context }: BlankPlanRightPanelsProps) {
  return (
    <RightSettingsPanel viewRightPanel={context.viewRightPanel}>
      <>
        <TemplateSettingsPanel context={context} />
        <SectionSettingsPanel context={context} />
        <TaskSettingsPanel context={context} />
        <FieldSettingsPanel context={context} />
      </>
    </RightSettingsPanel>
  );
}
