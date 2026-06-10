/**
 * Landing page config for Field Force — defines the suggestion chips
 * and carousel texts shown on the orchestrator's empty-state landing.
 *
 * - `chatSuggestions`: quick-start prompts for copilot mode (single-turn queries).
 * - `workstreamSuggestions`: orchestrate-mode prompts that kick off multi-step workflows.
 * - `carouselTexts`: rotating words in the hero headline ("AI-powered {word}").
 */

import {
  faBolt,
  faCube,
  faLocationDot,
  faWrench,
  faClipboardList,
  faLightbulb,
  faPlus,
  faPenToSquare,
  faRectangleList,
  faListCheck,
  faBell,
  faShieldCheck,
} from '@fortawesome/pro-regular-svg-icons';
import type { LandingConfig } from '../types';

export const fieldforceLanding: LandingConfig = {
  chatSuggestions: [
    { label: 'Show emergency tickets', icon: faBolt, query: 'Show me open emergency tickets at Anaheim' },
    { label: 'Create a digital media asset', icon: faCube, query: 'Create a digital media asset called Test Router at Anaheim' },
    { label: 'Browse Anaheim locations', icon: faLocationDot, query: 'Show me all Anaheim locations' },
    { label: 'Overdue maintenance', icon: faWrench, query: 'Show overdue maintenance tasks' },
    { label: 'Schema Aware Form', icon: faClipboardList, query: 'I need to create a new digital media asset schema aware form' },
    { label: 'Mock Up', icon: faLightbulb, query: 'Mock Ups' },
  ],
  workstreamSuggestions: [
    {
      label: 'Create ticket type',
      icon: faPlus,
      query: 'Create a new ticket type with fields, statuses, and role permissions',
      actionValue: 'create',
    },
    {
      label: 'Edit ticket type',
      icon: faPenToSquare,
      query: 'I need to make some changes to a ticket type I already have',
      actionValue: 'edit',
    },
    {
      label: 'Build forms',
      icon: faRectangleList,
      query: 'Create a form by defining its sections, fields, and validations',
    },
    {
      label: 'Configure statuses',
      icon: faListCheck,
      query: 'Configure statuses and their transitions for a ticket type',
    },
    {
      label: 'Manage notifications',
      icon: faBell,
      query: 'Configure notification rules by defining triggers, recipients, and channels',
    },
    {
      label: 'Manage permissions',
      icon: faShieldCheck,
      query: 'Configure permissions by assigning role-based access at the field, section, and status level',
    },
  ],
  carouselTexts: ['workflows', 'operations', 'command'],
};
