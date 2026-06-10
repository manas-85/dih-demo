import { getDynamicComponent, DYNAMIC_COMPONENTS } from '../registry';

describe('getDynamicComponent', () => {
  it('returns the entry for DataTableCard', () => {
    const entry = getDynamicComponent('DataTableCard');
    expect(entry).not.toBeNull();
    expect(entry!.Component).toBeDefined();
    expect(entry!.schema).toBeDefined();
  });

  it('returns the entry for MarkdownDataGrid', () => {
    const entry = getDynamicComponent('MarkdownDataGrid');
    expect(entry).not.toBeNull();
  });

  it('returns null for an unknown component name', () => {
    expect(getDynamicComponent('NonExistentWidget')).toBeNull();
  });

  it('returns null for an empty string', () => {
    expect(getDynamicComponent('')).toBeNull();
  });
});

describe('DYNAMIC_COMPONENTS registry', () => {
  it('has entries for all expected component names', () => {
    const expectedNames = ['DataTableCard', 'MarkdownDataGrid'];
    for (const name of expectedNames) {
      expect(DYNAMIC_COMPONENTS).toHaveProperty(name);
    }
  });

  it('every entry has a Component and schema field', () => {
    for (const [name, entry] of Object.entries(DYNAMIC_COMPONENTS)) {
      expect(entry.Component).toBeDefined();
      expect(entry.schema).toBeDefined();
    }
  });
});

describe('DataTableCard schema validation', () => {
  const entry = getDynamicComponent('DataTableCard')!;

  it('accepts valid table props', () => {
    const result = entry.schema.safeParse({
      title: 'Test Table',
      columns: [{ key: 'name', label: 'Name' }],
      rows: [{ name: 'Alice' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts props without optional title', () => {
    const result = entry.schema.safeParse({
      columns: [{ key: 'id', label: 'ID' }],
      rows: [],
    });
    expect(result.success).toBe(true);
  });

  it('rejects props without columns', () => {
    const result = entry.schema.safeParse({
      rows: [{ name: 'Alice' }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects props without rows', () => {
    const result = entry.schema.safeParse({
      columns: [{ key: 'name', label: 'Name' }],
    });
    expect(result.success).toBe(false);
  });

  it('rejects columns with missing key', () => {
    const result = entry.schema.safeParse({
      columns: [{ label: 'Name' }],
      rows: [],
    });
    expect(result.success).toBe(false);
  });

  it('rejects columns with missing label', () => {
    const result = entry.schema.safeParse({
      columns: [{ key: 'name' }],
      rows: [],
    });
    expect(result.success).toBe(false);
  });

  it('accepts null totalCount', () => {
    const result = entry.schema.safeParse({
      columns: [{ key: 'id', label: 'ID' }],
      rows: [],
      totalCount: null,
    });
    expect(result.success).toBe(true);
  });

  it('accepts integer totalCount', () => {
    const result = entry.schema.safeParse({
      columns: [{ key: 'id', label: 'ID' }],
      rows: [],
      totalCount: 42,
    });
    expect(result.success).toBe(true);
  });

  it('rejects float totalCount', () => {
    const result = entry.schema.safeParse({
      columns: [{ key: 'id', label: 'ID' }],
      rows: [],
      totalCount: 3.14,
    });
    expect(result.success).toBe(false);
  });
});
