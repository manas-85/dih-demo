// ---- Message types ----

export type WorkflowMessageType = 'user' | 'assistant' | 'tool_call' | 'confirmation' | 'error' | 'action_buttons' | 'result_card';

export interface ActionButton {
  label: string;
  value: string;
}

export interface WorkflowMessage {
  type: WorkflowMessageType;
  text?: string;
  title?: string;
  detail?: string;
  confirmed?: boolean;
  actions?: ActionButton[];
}

export interface WorkflowPanelConfig {
  title: string;
  content: string;
}

export interface WorkflowSubStep {
  label: string;
  chat: WorkflowMessage[];
  panel: WorkflowPanelConfig;
}

export interface WorkflowStep {
  title: string;
  label: string;
  chat: WorkflowMessage[];
  panel: WorkflowPanelConfig;
  subSteps?: WorkflowSubStep[];
}
