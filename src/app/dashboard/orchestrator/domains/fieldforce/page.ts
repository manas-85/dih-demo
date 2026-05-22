import type { PageConfig } from '../types';
import { paths } from '@/paths';

export const fieldforcePage: PageConfig = {
  contextRules: [
    {
      paramKey: 'context',
      paramValue: 'ticket-types',
      breadcrumbs: [
        { label: 'Ticket Types', href: paths.dashboard.configuration.ticket.index },
        { label: 'Orchestrator' },
      ],
      subtitle: 'Configure ticket types using natural language',
    },
  ],
};
