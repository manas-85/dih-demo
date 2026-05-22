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
