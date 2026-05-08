'use client';

import React from 'react';

interface RightSettingsPanelProps {
  viewRightPanel: boolean;
  children: React.ReactNode;
}

function RightSettingsPanelComponent({
  viewRightPanel,
  children,
}: RightSettingsPanelProps) {
  if (!viewRightPanel) return null;

  return <>{children}</>;
}

export const RightSettingsPanel = React.memo(RightSettingsPanelComponent);
