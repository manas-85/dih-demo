/**
 * Disambiguation config for Field Force — controls how the orchestrator
 * presents multiple matching entities (e.g. locations) for the user to
 * choose from when a query is ambiguous.
 *
 * `fieldMapping` maps backend entity keys to display slots in the
 * disambiguation card. `selectMessageFormat` is the chat message
 * template sent when the user picks an option.
 */

import type { DisambiguationConfig } from '../types';

export const fieldforceDisambiguation: DisambiguationConfig = {
  fieldMapping: {
    nameKey: 'name',
    subtitleTemplate: '{code} · {city}, {state}',
    keyField: 'code',
    typeKey: 'type',
  },
  selectMessageFormat: '[LOCATION_SELECT] {name} ({code})',
  selectMessagePrefix: '[LOCATION_SELECT]',
};
