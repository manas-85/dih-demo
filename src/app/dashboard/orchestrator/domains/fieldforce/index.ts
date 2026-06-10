/**
 * Field Force domain configuration — assembles all sub-configs (modules,
 * disambiguation, result cards, landing page, workflows, page routing)
 * into a single DomainConfig consumed by the orchestrator shell.
 */

import type { DomainConfig } from '../types';
import { fieldforceLanding } from './landing';
import { fieldforceResultCard } from './result-card';
import { fieldforceDisambiguation } from './disambiguation';
import { fieldforceModules } from './modules';
import { fieldforceTicketTypeWorkflow } from './ticket-type-workflow';
import { fieldforcePage } from './page';

/** Complete domain config for the Field Force tenant. */
export const fieldforceDomainConfig: DomainConfig = {
  identity: {
    id: 'fieldforce',
    displayName: 'Field Force',
  },
  modules: fieldforceModules,
  disambiguation: fieldforceDisambiguation,
  resultCard: fieldforceResultCard,
  landing: fieldforceLanding,
  workflows: [fieldforceTicketTypeWorkflow],
  page: fieldforcePage,
};
