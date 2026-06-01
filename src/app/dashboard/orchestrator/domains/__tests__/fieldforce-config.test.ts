import { fieldforceDomainConfig } from '../fieldforce/index';
import { fieldforceDisambiguation } from '../fieldforce/disambiguation';
import { fieldforceResultCard } from '../fieldforce/result-card';
import { fieldforceLanding } from '../fieldforce/landing';
import { fieldforceWorkflowStages } from '../fieldforce/workflow-stages';

describe('fieldforceDomainConfig', () => {
  it('has the expected identity', () => {
    expect(fieldforceDomainConfig.identity.id).toBe('fieldforce');
    expect(fieldforceDomainConfig.identity.displayName).toBe('Field Force');
  });

  it('has all required top-level keys', () => {
    expect(fieldforceDomainConfig.modules).toBeDefined();
    expect(fieldforceDomainConfig.disambiguation).toBeDefined();
    expect(fieldforceDomainConfig.resultCard).toBeDefined();
    expect(fieldforceDomainConfig.landing).toBeDefined();
    expect(fieldforceDomainConfig.workflows).toBeDefined();
    expect(fieldforceDomainConfig.page).toBeDefined();
  });

  it('has at least one workflow', () => {
    expect(fieldforceDomainConfig.workflows.length).toBeGreaterThanOrEqual(1);
  });
});

describe('fieldforceDisambiguation', () => {
  it('has the expected field mapping keys', () => {
    const { fieldMapping } = fieldforceDisambiguation;
    expect(fieldMapping.nameKey).toBe('name');
    expect(fieldMapping.keyField).toBe('code');
    expect(fieldMapping.typeKey).toBe('type');
  });

  it('has a subtitleTemplate with interpolation tokens', () => {
    expect(fieldforceDisambiguation.fieldMapping.subtitleTemplate).toContain('{code}');
  });

  it('has selectMessageFormat with interpolation tokens', () => {
    expect(fieldforceDisambiguation.selectMessageFormat).toContain('{name}');
    expect(fieldforceDisambiguation.selectMessageFormat).toContain('{code}');
  });

  it('has a non-empty selectMessagePrefix', () => {
    expect(fieldforceDisambiguation.selectMessagePrefix.length).toBeGreaterThan(0);
  });
});

describe('fieldforceResultCard', () => {
  it('has all required field mapping keys', () => {
    const { fieldMapping } = fieldforceResultCard;
    expect(fieldMapping.idKey).toBe('ticket_id');
    expect(fieldMapping.titleKey).toBe('summary');
    expect(fieldMapping.statusKey).toBe('current_status_name');
    expect(fieldMapping.timestampKey).toBe('updated_at');
    expect(fieldMapping.fallbackIdKey).toBe('id');
  });

  it('has optional priority and type keys', () => {
    const { fieldMapping } = fieldforceResultCard;
    expect(fieldMapping.priorityKey).toBe('priority_name');
    expect(fieldMapping.typeKey).toBe('ticket_type_name');
  });

  it('maps priority names to valid chip colors', () => {
    const validColors = ['default', 'primary', 'secondary', 'error', 'info', 'success', 'warning'];
    for (const color of Object.values(fieldforceResultCard.priorityColors)) {
      expect(validColors).toContain(color);
    }
  });

  it('maps status names to valid chip colors', () => {
    const validColors = ['default', 'primary', 'secondary', 'error', 'info', 'success', 'warning'];
    for (const color of Object.values(fieldforceResultCard.statusColors)) {
      expect(validColors).toContain(color);
    }
  });

  it('has high, medium, low priority entries', () => {
    expect(fieldforceResultCard.priorityColors).toHaveProperty('high');
    expect(fieldforceResultCard.priorityColors).toHaveProperty('medium');
    expect(fieldforceResultCard.priorityColors).toHaveProperty('low');
  });
});

describe('fieldforceLanding', () => {
  it('has chat suggestions', () => {
    expect(fieldforceLanding.chatSuggestions.length).toBeGreaterThan(0);
  });

  it('has workstream suggestions', () => {
    expect(fieldforceLanding.workstreamSuggestions.length).toBeGreaterThan(0);
  });

  it('has carousel texts', () => {
    expect(fieldforceLanding.carouselTexts.length).toBeGreaterThan(0);
  });

  it('every chat suggestion has label and query', () => {
    for (const suggestion of fieldforceLanding.chatSuggestions) {
      expect(suggestion.label).toBeTruthy();
      expect(suggestion.query).toBeTruthy();
    }
  });

  it('every workstream suggestion has label and query', () => {
    for (const suggestion of fieldforceLanding.workstreamSuggestions) {
      expect(suggestion.label).toBeTruthy();
      expect(suggestion.query).toBeTruthy();
    }
  });
});

describe('fieldforceWorkflowStages', () => {
  it('defines stages in the expected order', () => {
    const ids = fieldforceWorkflowStages.map((s) => s.id);
    expect(ids).toEqual([
      'type_basics',
      'fields',
      'forms',
      'workflow',
      'permissions',
      'notifications',
      'linking',
    ]);
  });

  it('every stage has an id and label', () => {
    for (const stage of fieldforceWorkflowStages) {
      expect(stage.id).toBeTruthy();
      expect(stage.label).toBeTruthy();
    }
  });

  it('stages with children have valid child definitions', () => {
    const withChildren = fieldforceWorkflowStages.filter((s) => s.children);
    expect(withChildren.length).toBeGreaterThan(0);
    for (const stage of withChildren) {
      for (const child of stage.children!) {
        expect(child.id).toBeTruthy();
        expect(child.label).toBeTruthy();
        expect(child.tools || child.ruleType).toBeTruthy();
      }
    }
  });

  it('every stage or child has at least one tool or ruleType', () => {
    for (const stage of fieldforceWorkflowStages) {
      const hasOwn = !!(stage.tools?.length || stage.ruleType);
      const hasChild = stage.children?.some((c) => !!(c.tools?.length || c.ruleType));
      expect(hasOwn || hasChild).toBe(true);
    }
  });

  it('no duplicate stage ids across parents and children', () => {
    const allIds: string[] = [];
    for (const stage of fieldforceWorkflowStages) {
      allIds.push(stage.id);
      for (const child of stage.children ?? []) {
        allIds.push(child.id);
      }
    }
    expect(new Set(allIds).size).toBe(allIds.length);
  });
});
