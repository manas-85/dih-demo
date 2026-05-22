import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import type { WorkflowStep } from '../utils/workflow-types';
import type { WorkflowStage } from '../utils/workflow-stages';

// ── Chip color (matches MUI Chip `color` prop) ──────────────────────

export type ChipColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'error'
  | 'info'
  | 'success'
  | 'warning';

// ── Identity ────────────────────────────────────────────────────────

export interface DomainIdentity {
  id: string;
  displayName: string;
}

// ── Modules (form-card + field-info-card) ────────────────────────────

export interface ModuleDefinition {
  key: string;
  label: string;
  icon: IconDefinition;
  color: string;
}

export interface NormalizedField {
  id: string;
  name: string;
  label: string;
  dataTypeId: number;
  dataTypeName: string;
  isRequired: boolean;
  options?: { id: string; text: string }[] | null;
  sortOrder: number;
  isGeneral?: boolean;
}

export interface FieldInfoRow {
  name: string;
  dataType: string;
  required: boolean;
  options: string;
}

export interface ModuleAdapter {
  fetchTypes: () => Promise<{ id: string; name: string }[]>;
  fetchFormFields: (typeId: string) => Promise<NormalizedField[]>;
  fetchFieldInfoRows: () => Promise<{ typeName: string; rows: FieldInfoRow[] }>;
}

export interface ModuleConfig {
  meta: ModuleDefinition;
  adapter: ModuleAdapter;
}

// ── Disambiguation ──────────────────────────────────────────────────

export interface DisambiguationFieldMapping {
  nameKey: string;
  subtitleTemplate: string;
  keyField: string;
  typeKey: string;
}

export interface DisambiguationConfig {
  fieldMapping: DisambiguationFieldMapping;
  selectMessageFormat: string;
  selectMessagePrefix: string;
}

// ── Result Card ─────────────────────────────────────────────────────

export interface ResultCardFieldMapping {
  idKey: string;
  titleKey: string;
  statusKey: string;
  priorityKey?: string;
  typeKey?: string;
  creatorKey?: string;
  timestampKey: string;
  fallbackIdKey: string;
}

export interface ResultCardConfig {
  fieldMapping: ResultCardFieldMapping;
  priorityColors: Record<string, ChipColor>;
  statusColors: Record<string, ChipColor>;
}

// ── Landing & Suggestions ───────────────────────────────────────────

export interface Suggestion {
  label: string;
  icon?: IconDefinition;
  query: string;
  actionValue?: string;
}

export interface LandingConfig {
  chatSuggestions: Suggestion[];
  workstreamSuggestions: Suggestion[];
  carouselTexts: string[];
}

// ── Workflow Definition ─────────────────────────────────────────────

/** A pluggable workflow — any domain can register multiple of these. */
export interface WorkflowDefinition {
  /** Unique id used for auto-detection and reset. */
  id: string;
  /** Human-readable label shown in the stepper header. */
  label: string;
  /** Ordered workflow steps rendered in the stepper. */
  steps: WorkflowStep[];
  /** Tool/rule-type → step mapping so SSE events drive the right step. */
  stages: WorkflowStage[];
}

// ── Page Routing ────────────────────────────────────────────────────

export interface PageContextRule {
  paramKey: string;
  paramValue: string;
  breadcrumbs: { label: string; href?: string }[];
  subtitle: string;
}

export interface PageConfig {
  contextRules: PageContextRule[];
}

// ── Top-Level Domain Config ─────────────────────────────────────────

export interface DomainConfig {
  identity: DomainIdentity;
  modules: ModuleConfig[];
  disambiguation: DisambiguationConfig;
  resultCard: ResultCardConfig;
  landing: LandingConfig;
  /** Pluggable workflows — each defines its own steps + tool mappings. */
  workflows: WorkflowDefinition[];
  page: PageConfig;
}
