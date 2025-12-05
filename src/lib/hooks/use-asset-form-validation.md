# useAssetFormValidation Hook

## Overview

A custom React hook that provides form validation for the asset creation/edit workflow. It tracks two key states:

- **Dirty State (`isDirty`)**: Whether the form has been modified from its initial values
- **Valid State (`isValid`)**: Whether all required fields have valid values

## File Location

```
src/lib/hooks/use-asset-form-validation.ts
```

## Usage

```typescript
import { useAssetFormValidation } from '@/lib/hooks/use-asset-form-validation';

const { isDirty, isValid } = useAssetFormValidation({
  assetDefinedQuestion,
  selectedLocation,
  selectedCategory,
  formConfiguration,
  assetId,
});
```

## Interface

### Props

| Prop | Type | Description |
|------|------|-------------|
| `assetDefinedQuestion` | `CreateAssetRequest` | The current form data including field responses |
| `selectedLocation` | `{ id, name, address } \| null` | Currently selected location |
| `selectedCategory` | `string \| null` | Currently selected asset type/category |
| `formConfiguration` | `any \| null` | Form configuration from the API |
| `assetId` | `string \| undefined` | Asset ID (present in edit mode, undefined in create mode) |

### Return Value

| Property | Type | Description |
|----------|------|-------------|
| `isDirty` | `boolean` | `true` if form has changes from initial state |
| `isValid` | `boolean` | `true` if all required fields are properly filled |

---

## Logic & Rationale

### 1. Dirty State Tracking

#### Problem
We need to know if the user has made any changes to the form so we can:
- Warn before discarding unsaved changes
- Enable/disable save buttons appropriately
- Track which fields need to be sent in update requests

#### Solution
The hook captures the initial form state when the form first loads and compares it against current values.

#### Implementation

**Step 1: Store Initial State in Refs**

```typescript
const initialFormStateRef = useRef<CreateAssetRequest | null>(null);
const initialLocationRef = useRef<{ id, name, address } | null>(null);
const initialCategoryRef = useRef<string | null>(null);
```

Refs are used because:
- They persist across re-renders without causing re-renders themselves
- They allow us to capture a "snapshot" of the initial state

**Step 2: Capture Initial State Once**

Initial state is captured when:
1. Form configuration exists
2. Field responses are populated
3. Category is selected
4. Initial state hasn't been set yet

```typescript
useEffect(() => {
  if (
    formConfiguration &&
    assetDefinedQuestion.fieldResponses?.length > 0 &&
    selectedCategory &&
    !initialFormStateRef.current
  ) {
    initialFormStateRef.current = deepClone(assetDefinedQuestion);
    initialLocationRef.current = deepClone(selectedLocation);
    initialCategoryRef.current = selectedCategory;
  }
}, [formConfiguration, assetDefinedQuestion.fieldResponses, selectedLocation, selectedCategory]);
```

**Step 3: Reset on Context Change**

When switching between create/edit modes or changing asset types:

```typescript
useEffect(() => {
  if (lastAssetTypeIdRef.current !== currentAssetTypeId || lastAssetIdRef.current !== assetId) {
    initialFormStateRef.current = null;
    // ... reset other refs
  }
}, [formConfiguration?.assetTypeId, assetId]);
```

**Step 4: Compare Using Deep Equality**

```typescript
const isDirty =
  !deepEqual(assetDefinedQuestion, initialFormStateRef.current) ||
  !deepEqual(selectedLocation, initialLocationRef.current) ||
  selectedCategory !== initialCategoryRef.current;
```

---

### 2. Required Field Validation

#### Problem
Different field types require different validation logic:
- Dropdowns need at least one selection
- File fields need at least one non-deleted file
- Text fields need non-empty trimmed strings
- Some fields are conditionally required based on other field values

#### Solution
A type-aware validation function that handles each data type appropriately.

#### Implementation

**Step 1: Skip Non-Required Fields**

```typescript
if (!isRequired) return true;
```

**Step 2: Handle Conditional Requirements**

Some fields are only required based on the "Serialized" field value:

| Field | Required When |
|-------|---------------|
| Serial Number | Serialized = "Yes" |
| Quantity | Serialized = "No" |

```typescript
if (field.defaultFieldId === AssetDefaultQuestionsType.serial_number) {
  const serializedField = assetDefinedQuestion.fieldResponses?.find(
    f => f.defaultFieldId === AssetDefaultQuestionsType.serialized
  );
  const serializedLabel = serializedOption?.label || '';
  if (serializedLabel !== 'Yes') {
    return true; // Not required in this context
  }
}
```

**Step 3: Validate by Data Type**

| Data Type | Validation Rule |
|-----------|-----------------|
| `Dropdown` | `dropdownSelections.length > 0` |
| `Document`, `Media`, `Image` | At least one non-deleted file in `mediaFiles` |
| `Text`, `Notes`, `PhoneNumber` | Non-empty trimmed string |
| `WholeNumber`, `Decimal` | Value is not null/undefined/empty |
| `Date`, `DateTime` | Non-empty trimmed string |

```typescript
switch (dataTypeId) {
  case DataTypeEnum.Dropdown:
    return !!(dropdownSelections && dropdownSelections.length > 0);

  case DataTypeEnum.Document:
  case DataTypeEnum.Media:
  case DataTypeEnum.Image:
    return !!(mediaFiles && mediaFiles.filter(f => !f.isDeleted).length > 0);

  case DataTypeEnum.Text:
  case DataTypeEnum.Notes:
  case DataTypeEnum.PhoneNumber:
    return !!(value && typeof value === 'string' && value.trim().length > 0);

  // ... other types
}
```

---

## Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      Hook Initialization                         │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  useEffect: Check if asset type or mode changed                  │
│  If changed → Reset initial state refs to null                   │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  useEffect: Capture initial state                                │
│  Conditions: formConfig + fieldResponses + category + !initial   │
│  Action: Deep clone current values into refs                     │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  useEffect: Reset on category clear                              │
│  If !selectedCategory → Reset all initial refs to null           │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    useMemo Calculation                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────────┐    ┌────────────────────┐               │
│  │   Calculate        │    │   Calculate        │               │
│  │   isDirty          │    │   isValid          │               │
│  │                    │    │                    │               │
│  │ • Compare form     │    │ • Check category   │               │
│  │ • Compare location │    │ • Loop all fields  │               │
│  │ • Compare category │    │ • Validate each    │               │
│  │                    │    │   by type          │               │
│  └────────────────────┘    └────────────────────┘               │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│              Return { isDirty, isValid }                         │
└─────────────────────────────────────────────────────────────────┘
```

---

## Helper Functions

### `deepEqual(obj1, obj2)`

Recursively compares two objects for equality. Handles:
- Primitive values
- Null/undefined
- Nested objects
- Arrays

### `deepClone(obj)`

Creates a deep copy using `JSON.parse(JSON.stringify(obj))`.

**Note**: This approach works for plain objects but won't preserve:
- Functions
- Dates (converted to strings)
- undefined values
- Circular references

### `isFieldValueValid(field, assetDefinedQuestion)`

Validates a single field based on:
1. Required status
2. Conditional visibility rules
3. Data type-specific validation

---

## Performance Considerations

1. **useMemo**: The validation result is memoized and only recalculates when dependencies change
2. **Early Exit**: Field validation loop breaks on first invalid field for performance
3. **Ref-based State**: Initial state uses refs to avoid unnecessary re-renders

---

## Dependencies

- `react`: useMemo, useRef, useEffect
- `@/types/assets`: CreateAssetRequest, FieldResponse, AssetDefaultQuestionsType
- `@/types/dataTypeEnum`: DataTypeEnum

---

## Related Files

- `src/app/dashboard/assets/asset-listing/asset-creation-edit/page.tsx` - Main consumer of this hook
- `src/types/assets.ts` - Type definitions for form data structures
- `src/types/dataTypeEnum.ts` - Enum for field data types
