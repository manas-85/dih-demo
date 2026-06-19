'use client';

import { useMemo } from 'react';
import { paths } from 'src/paths';
import type { DealRecord } from './deal-data';
import { DealFinancialDetailBody } from './deal-financial-detail-body';
import { getDealDetailProfile } from './deal-detail-profiles';
import { DealDetailPageShell, useDealDetailNav } from './deal-detail-shared';

interface DealPipelineDetailViewProps {
  deal: DealRecord;
}

export function DealPipelineDetailView({ deal }: DealPipelineDetailViewProps) {
  const profile = useMemo(() => getDealDetailProfile(deal), [deal]);
  const currentLabel = `${deal.codename} · ${deal.targetName}`;

  useDealDetailNav({
    parentLabel: 'Pipeline dashboard',
    parentHref: `${paths.dashboard.hubDeals}?tab=pipeline`,
    currentLabel,
    subTitle: profile.subtitle,
  });

  return (
    <DealDetailPageShell>
      <DealFinancialDetailBody profile={profile} headerBadges={profile.headerBadges} />
    </DealDetailPageShell>
  );
}
