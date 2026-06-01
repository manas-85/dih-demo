/**
 * Page routing config for Field Force — controls breadcrumbs and subtitles
 * when the orchestrator is opened from a specific context (e.g. the
 * ticket-types configuration page).
 *
 * Each `contextRule` matches a URL search param (`?context=ticket-types`)
 * and overrides the page shell with domain-appropriate breadcrumbs.
 */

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
