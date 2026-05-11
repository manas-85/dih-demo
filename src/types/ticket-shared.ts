/**
 * Shared ticket-related type fragments reused across ticket type/config/details modules.
 */
export interface SortableItem {
  sortOrder: number;
}

export interface ValueDisplayPair {
  value: string;
  displayText: string;
}

export interface BaseDropdownValue extends SortableItem, ValueDisplayPair {
  id: string;
  isActive?: boolean;
}

export interface BaseDropdownGroup<TValue extends BaseDropdownValue = BaseDropdownValue> {
  id: string;
  groupName: string;
  values: TValue[];
}

export interface BaseDataType {
  id: string | number;
  typeName: string;
}
