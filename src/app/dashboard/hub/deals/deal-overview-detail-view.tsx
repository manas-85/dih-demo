'use client';

import { useMemo } from 'react';
import { paths } from 'src/paths';
import type { DealRecord } from './deal-data';
import { DealFinancialDetailBody } from './deal-financial-detail-body';
import {
  getDealDetailProfile,
  getOverviewHeaderBadges,
  OVERVIEW_DETAIL_SUBTITLE,
} from './deal-detail-profiles';
import { DealDetailPageShell, useDealDetailNav } from './deal-detail-shared';

interface DealOverviewDetailViewProps {
  deal: DealRecord;
}

export function DealOverviewDetailView({ deal }: DealOverviewDetailViewProps) {
  const profile = useMemo(() => getDealDetailProfile(deal), [deal]);
  const currentLabel = `${deal.codename} · ${deal.targetName}`;
  const headerBadges = useMemo(() => getOverviewHeaderBadges(deal), [deal]);

  useDealDetailNav({
    parentLabel: 'Deals register',
    parentHref: paths.dashboard.hubDeals,
    currentLabel,
    subTitle: OVERVIEW_DETAIL_SUBTITLE,
  });

  return (
    <DealDetailPageShell>
      <DealFinancialDetailBody
        profile={profile}
        headerBadges={headerBadges}
        showNextActions={false}
        showOwnerFields={false}
      />
    </DealDetailPageShell>
  );
}
