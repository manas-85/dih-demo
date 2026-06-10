import React from 'react';
import { renderHook } from '@testing-library/react';
import { DomainConfigProvider, useDomainConfig } from '../context';
import type { DomainConfig } from '../types';

const mockConfig: DomainConfig = {
  identity: { id: 'test', displayName: 'Test Domain' },
  modules: [],
  disambiguation: {
    fieldMapping: {
      nameKey: 'name',
      subtitleTemplate: '{code}',
      keyField: 'code',
      typeKey: 'type',
    },
    selectMessageFormat: '{name}',
    selectMessagePrefix: '[SEL]',
  },
  resultCard: {
    fieldMapping: {
      idKey: 'id',
      titleKey: 'title',
      statusKey: 'status',
      timestampKey: 'updated_at',
      fallbackIdKey: 'id',
    },
    priorityColors: {},
    statusColors: {},
  },
  landing: {
    chatSuggestions: [],
    workstreamSuggestions: [],
    carouselTexts: [],
  },
  workflows: [],
  page: { contextRules: [] },
};

describe('DomainConfigProvider + useDomainConfig', () => {
  it('provides the config to children via context', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <DomainConfigProvider config={mockConfig}>{children}</DomainConfigProvider>
    );
    const { result } = renderHook(() => useDomainConfig(), { wrapper });
    expect(result.current.identity.id).toBe('test');
    expect(result.current.identity.displayName).toBe('Test Domain');
  });

  it('throws an error when used outside of the provider', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => {
      renderHook(() => useDomainConfig());
    }).toThrow('useDomainConfig must be used within a <DomainConfigProvider>');
    consoleSpy.mockRestore();
  });

  it('provides all top-level config fields', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <DomainConfigProvider config={mockConfig}>{children}</DomainConfigProvider>
    );
    const { result } = renderHook(() => useDomainConfig(), { wrapper });
    expect(result.current.modules).toEqual([]);
    expect(result.current.disambiguation).toBeDefined();
    expect(result.current.resultCard).toBeDefined();
    expect(result.current.landing).toBeDefined();
    expect(result.current.workflows).toEqual([]);
    expect(result.current.page).toBeDefined();
  });
});
