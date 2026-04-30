import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tenantKey } from '@/lib/utils/query-keys';
import { ticketTypesApi } from '@/app/api/ticket-types';
import type {
  FieldDependenciesResponse,
  FieldDependency,
  CreateFieldDependencyRequest,
  UpdateFieldDependencyRequest,
  PublishedFormFieldsResponse,
  PublishedFormField,
} from '@/types/ticket-types';

// ─────────────────────────────────────────────────────────────
// Query Keys
// ─────────────────────────────────────────────────────────────

export const fieldDependencyKeys = {
  get all() { return [tenantKey(), 'field-dependencies'] as const; },
  list: (ticketTypeId: string, formId: string) => [...fieldDependencyKeys.all, ticketTypeId, formId] as const,
  publishedFields: (ticketTypeId: string, formId: string) => [tenantKey(), 'published-form-fields', ticketTypeId, formId] as const,
};

// ─────────────────────────────────────────────────────────────
// Query Hooks
// ─────────────────────────────────────────────────────────────

/**
 * Hook for fetching field dependencies for a ticket type and form
 */
export function useFieldDependencies(ticketTypeId: string, formId: string | undefined) {
  return useQuery<FieldDependenciesResponse, Error>({
    queryKey: fieldDependencyKeys.list(ticketTypeId, formId ?? ''),
    queryFn: async ({ signal }) => {
      if (!formId) {
        return { dependencies: [] };
      }
      return ticketTypesApi.getFieldDependencies(ticketTypeId, formId, signal);
    },
    enabled: Boolean(ticketTypeId && formId),
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 5,
  });
}

/**
 * Hook for fetching published form fields (dropdown fields only)
 */
export function usePublishedFormFields(ticketTypeId: string, formId: string | undefined) {
  return useQuery<PublishedFormFieldsResponse, Error>({
    queryKey: fieldDependencyKeys.publishedFields(ticketTypeId, formId ?? ''),
    queryFn: async ({ signal }) => {
      if (!formId) {
        return { fields: [] };
      }
      return ticketTypesApi.getPublishedFormFields(ticketTypeId, formId, signal);
    },
    enabled: Boolean(ticketTypeId && formId),
    staleTime: 1000 * 60,
    gcTime: 1000 * 60 * 5,
    select: (data) => ({
      ...data,
      fields: data.fields.filter((field) => field.dataTypeName === 'dropdown' && !field.isRepeatable),
    }),
  });
}

const EMPTY_FIELDS: PublishedFormField[] = [];

/**
 * Hook for getting dropdown fields with their values
 */
export function useDropdownFields(ticketTypeId: string, formId: string | undefined) {
  const { data, ...rest } = usePublishedFormFields(ticketTypeId, formId);

  return {
    ...rest,
    data: data?.fields ?? EMPTY_FIELDS,
  };
}

// ─────────────────────────────────────────────────────────────
// Mutation Hooks
// ─────────────────────────────────────────────────────────────

/**
 * Hook for creating a field dependency
 */
export function useCreateFieldDependency() {
  const queryClient = useQueryClient();

  return useMutation<FieldDependency, Error, { ticketTypeId: string; formId: string; request: CreateFieldDependencyRequest }>({
    mutationFn: async ({ ticketTypeId, request }) => {
      return ticketTypesApi.createFieldDependency(ticketTypeId, request);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: fieldDependencyKeys.list(variables.ticketTypeId, variables.formId),
      });
    },
  });
}

/**
 * Hook for updating a field dependency
 */
export function useUpdateFieldDependency() {
  const queryClient = useQueryClient();

  return useMutation<
    FieldDependency,
    Error,
    { ticketTypeId: string; formId: string; dependencyId: string; request: UpdateFieldDependencyRequest }
  >({
    mutationFn: async ({ ticketTypeId, dependencyId, request }) => {
      return ticketTypesApi.updateFieldDependency(ticketTypeId, dependencyId, request);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: fieldDependencyKeys.list(variables.ticketTypeId, variables.formId),
      });
    },
  });
}

/**
 * Hook for deleting a field dependency
 */
export function useDeleteFieldDependency() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { ticketTypeId: string; formId: string; dependencyId: string }>({
    mutationFn: async ({ ticketTypeId, dependencyId }) => {
      return ticketTypesApi.deleteFieldDependency(ticketTypeId, dependencyId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: fieldDependencyKeys.list(variables.ticketTypeId, variables.formId),
      });
    },
  });
}

// ─────────────────────────────────────────────────────────────
// Helper Functions
// ─────────────────────────────────────────────────────────────

/**
 * Check if a dependency would create a circular reference
 * A circular dependency exists when field A depends on B and B depends on A (directly or indirectly)
 */
export function wouldCreateCircularDependency(
  existingDependencies: FieldDependency[],
  parentFieldId: string,
  childFieldId: string
): boolean {
  const visited = new Set<string>();

  function hasPath(from: string, to: string): boolean {
    if (from === to) return true;
    if (visited.has(from)) return false;

    visited.add(from);

    const childDependencies = existingDependencies.filter((dep) => dep.parentFieldId === from);

    for (const dep of childDependencies) {
      if (hasPath(dep.childFieldId, to)) {
        return true;
      }
    }

    return false;
  }

  return hasPath(childFieldId, parentFieldId);
}

/**
 * Get available dependent field options (excluding fields that would create circular dependencies)
 */
export function getAvailableDependentFields(
  allFields: PublishedFormField[],
  existingDependencies: FieldDependency[],
  parentFieldId: string,
  currentDependencyId?: string
): PublishedFormField[] {
  const filteredDependencies = currentDependencyId
    ? existingDependencies.filter((dep) => dep.id !== currentDependencyId)
    : existingDependencies;

  return allFields.filter((field) => {
    if (field.id === parentFieldId) return false;
    return !wouldCreateCircularDependency(filteredDependencies, parentFieldId, field.id);
  });
}
