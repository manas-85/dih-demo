'use client';

import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SearchIcon from '@mui/icons-material/Search';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import BackspaceOutlinedIcon from '@mui/icons-material/BackspaceOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckIcon from '@mui/icons-material/Check';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  Menu,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileExclamation } from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from '@/components/scrollbar';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import type { RuleFormField } from '@/app/api/ticket-types/access-control';
import { useConditionRules } from './helpers/ConditionRulesHooks';
import type { ConditionItem, ConditionType, ConditionItemWithRuleId } from './helpers/ConditionRulesUtils';

/**
 * Module: Conditions Tab
 * Builds per-ticket-type conditional rules (Show/Hide, Update/Calculate,
 * Error/Warning). Each rule owns an ordered list of "if" predicates, an
 * optional formula expression, and a "do" action with type-specific
 * target inputs. State is kept local — no persistence hook is wired yet.
 */


const createOptions: ConditionType[] = ['Show/Hide Field', 'Update/Calculate Field', 'Error/Warning Text'];

// Formula builder tokens. Operator keys are stored verbatim; variable
// keys are stored either as a field ID or as a runtime-generated
// 'user-value-*' id so multiple numeric inputs can coexist in a
// single expression.
const formulaOperatorOptions = ['(', ')', '%', '+', '-', '*', '/', '[', ']', '{', '}'];

/** "Do" action options vary by rule type — each type exposes its own verbs. */
const getDoOptionsByConditionType = (type: ConditionType | undefined) => {
  if (type === 'Show/Hide Field') {
    return [
      { value: 'show-field', label: 'Show Field' },
      { value: 'hide-field', label: 'Hide Field' },
    ];
  }

  if (type === 'Update/Calculate Field') {
    return [
      // { value: 'update-field', label: 'Copy Field Value' }, // TODO: Implement copy field flow
      { value: 'calculate-field', label: 'Calculate Field Value' },
    ];
  }

  return [
    { value: 'error-text', label: 'Error Text' },
    { value: 'warning-text', label: 'Warning Text' },
  ];
};

// ConditionItem interface is imported from ./helpers/ConditionRulesUtils

interface ConditionsProps {
  ticketTypeId: string;
  selectedFormId?: string;
  /** Form fields passed from parent to avoid re-fetching */
  formFieldsFromParent?: RuleFormField[];
  onDirtyChange?: (dirty: boolean) => void;
}

/** Ref handle exposed by Conditions for parent dirty-check control */
export interface ConditionsRef {
  /** Returns true if there are unsaved changes */
  isDirty: () => boolean;
  /** Shows discard dialog if dirty; calls onConfirm immediately if clean. Returns true if action was allowed. */
  confirmIfDirty: (onConfirm: () => void) => boolean;
  /** Discards pending changes and resets to baseline */
  discardChanges: () => void;
}

/**
 * Builder UI for a ticket type's conditional rules. Users pick a rule
 * type (Show/Hide, Update/Calculate, Error/Warning), compose "if"
 * predicates, optionally build a formula, and choose the "do" action
 * and its targets. Persists rules to backend via useConditionRules hook.
 */
export const Conditions = forwardRef<ConditionsRef, ConditionsProps>(({ ticketTypeId, selectedFormId, formFieldsFromParent, onDirtyChange }, ref) => {
  // ── State ─────────────────────────────────────────────────
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [activeConditionId, setActiveConditionId] = useState<string | null>(null);

  // ── Backend Integration ──────────────────────────────────
  const {
    conditions,
    setConditions,
    isLoading,
    isSaving,
    isDirty,
    formFields,
    createCondition,
    saveCondition,
    deleteCondition: deleteConditionFromBackend,
    discardChanges,
    refetch,
  } = useConditionRules({ ticketTypeId, selectedFormId, formFieldsFromParent, onDirtyChange });

  // Track if user is trying to navigate away with unsaved changes
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);

  // Helper to check dirty state and show confirmation
  const confirmNavigationIfDirty = (onConfirm: () => void) => {
    if (isDirty && activeConditionId) {
      setPendingNavigation(() => onConfirm);
      setShowDiscardDialog(true);
    } else {
      onConfirm();
    }
  };

  const handleConfirmDiscard = () => {
    discardChanges();
    setShowDiscardDialog(false);
    if (pendingNavigation) {
      pendingNavigation();
      setPendingNavigation(null);
    }
  };

  const handleCancelDiscard = () => {
    setShowDiscardDialog(false);
    setPendingNavigation(null);
  };

  // Expose ref API for parent dirty-check control
  useImperativeHandle(ref, () => ({
    isDirty: () => isDirty && !!activeConditionId,
    confirmIfDirty: (onConfirm: () => void) => {
      if (isDirty && activeConditionId) {
        setPendingNavigation(() => onConfirm);
        setShowDiscardDialog(true);
        return false;
      }
      onConfirm();
      return true;
    },
    discardChanges,
  }), [isDirty, activeConditionId, discardChanges]);

  // Dynamic field options from the selected form
  const targetFieldOptions = useMemo(
    () => formFields.map(f => ({ value: f.id, label: f.displayName || f.fieldName })),
    [formFields]
  );
  const [conditionSearchQuery, setConditionSearchQuery] = useState('');
  const [isSummaryView, setIsSummaryView] = useState(true);
  const [hasInitializedView, setHasInitializedView] = useState(false);
  const [draggedConditionId, setDraggedConditionId] = useState<string | null>(null);
  const [conditionActionsAnchorEl, setConditionActionsAnchorEl] = useState<null | HTMLElement>(null);
  const [conditionActionsId, setConditionActionsId] = useState<string | null>(null);
  const [renamingConditionId, setRenamingConditionId] = useState<string | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');

  // Reset view state when form changes
  useEffect(() => {
    setHasInitializedView(false);
    setActiveConditionId(null);
    setIsSummaryView(true);
  }, [selectedFormId]);

  // Show summary view when rules are loaded initially
  useEffect(() => {
    if (!isLoading && !hasInitializedView && conditions.length > 0) {
      setIsSummaryView(true);
      setActiveConditionId(null);
      setHasInitializedView(true);
    }
  }, [isLoading, hasInitializedView, conditions.length]);

  // ── Derived Values ────────────────────────────────────────
  const hasConditions = conditions.length > 0;
  const activeCondition = useMemo(() => conditions.find(condition => condition.id === activeConditionId) ?? null, [conditions, activeConditionId]);
  const filteredSummaryConditions = useMemo(() => {
    const query = conditionSearchQuery.trim().toLowerCase();
    if (!query) return conditions;

    // Helper to resolve field ID to display name and section name
    const getFieldInfo = (fieldId: string | undefined) => {
      if (!fieldId) return { fieldName: '', sectionName: '' };
      const field = formFields.find(f => f.id === fieldId);
      return {
        fieldName: field?.displayName || field?.fieldName || '',
        sectionName: field?.sectionName || '',
      };
    };

    return conditions.filter((condition, index) => {
      // Collect all field IDs from IF rules and target fields
      const allFieldIds = [
        ...condition.ifRules.map(rule => rule.ifField),
        ...condition.targetFields,
        condition.fromField,
        condition.toField,
        condition.summaryField,
      ].filter(Boolean);

      // Resolve field IDs to names
      const fieldInfos = allFieldIds.map(id => getFieldInfo(id));
      const fieldNames = fieldInfos.map(info => info.fieldName);
      const sectionNames = fieldInfos.map(info => info.sectionName);

      const searchableText = [
        `condition ${index + 1}`,
        condition.name,
        condition.type,
        ...condition.ifRules.map(rule => rule.stateField),
        ...condition.ifRules.map(rule => rule.valueField),
        condition.doField,
        ...fieldNames,
        ...sectionNames,
      ]
        .join(' ')
        .toLowerCase();
      return searchableText.includes(query);
    });
  }, [conditions, conditionSearchQuery, formFields]);
  const isShowHideRule = activeCondition?.type === 'Show/Hide Field';
  const isUpdateCalculateRule = activeCondition?.type === 'Update/Calculate Field';
  const isErrorWarningRule = activeCondition?.type === 'Error/Warning Text';
  const activeDoOptions = getDoOptionsByConditionType(activeCondition?.type);
  // Guard against stale doField values: each condition type exposes a
  // different set of options, so a previously selected value is cleared
  // when it no longer maps to the current type's option list.
  const normalizedDoValue = activeDoOptions.some(option => option.value === activeCondition?.doField) ? (activeCondition?.doField ?? '') : '';

  // Exclude the "If" field(s) from the target field options
  const availableTargetFieldOptions = useMemo(() => {
    if (!activeCondition) return targetFieldOptions;
    const ifFieldIds = new Set(activeCondition.ifRules.map(rule => rule.ifField).filter(Boolean));
    return targetFieldOptions.filter(field => !ifFieldIds.has(field.value));
  }, [activeCondition, targetFieldOptions]);

  // Numeric data types for formula variables and summary field
  const numericDataTypeIds = [DataTypeEnum.WholeNumber, DataTypeEnum.Decimal];

  // Formula variable options: User Defined Value + whole/decimal numeric fields
  const variableOptions = useMemo(() => {
    const baseOptions = [{ value: 'user-value', label: 'User Defined Value' }];
    const numericFields = formFields
      .filter(f => numericDataTypeIds.includes(f.dataTypeId))
      .map(f => ({ value: f.id, label: f.displayName || f.fieldName }));
    return [...baseOptions, ...numericFields];
  }, [formFields]);

  // Summary field options: whole/decimal numeric fields, excluding If field(s) and formula variable fields
  const summaryFieldOptions = useMemo(() => {
    const ifFieldIds = new Set(activeCondition?.ifRules.map(rule => rule.ifField).filter(Boolean) ?? []);
    // Exclude fields used in the formula to prevent circular dependencies
    const formulaFieldIds = new Set(
      (activeCondition?.calculationFormulaTokens ?? []).filter(
        token => !token.startsWith('user-value-') && !formulaOperatorOptions.includes(token)
      )
    );
    return formFields
      .filter(f => numericDataTypeIds.includes(f.dataTypeId))
      .filter(f => !ifFieldIds.has(f.id))
      .filter(f => !formulaFieldIds.has(f.id))
      .map(f => ({ value: f.id, label: f.displayName || f.fieldName }));
  }, [formFields, activeCondition]);

  // Validation If field options: whole/decimal and date/datetime fields only
  const validationDataTypeIds = [DataTypeEnum.WholeNumber, DataTypeEnum.Decimal, DataTypeEnum.Date, DataTypeEnum.DateTime];
  const validationIfFieldOptions = useMemo(() => {
    return formFields
      .filter(f => validationDataTypeIds.includes(f.dataTypeId))
      .map(f => ({ value: f.id, label: f.displayName || f.fieldName }));
  }, [formFields]);

  // Get label for a formula token (field ID -> field name, or operator as-is)
  const getFormulaTokenLabel = (token: string): string => {
    if (formulaOperatorOptions.includes(token)) return token;
    const field = formFields.find(f => f.id === token);
    return field ? (field.displayName || field.fieldName) : token;
  };

  // Validate if condition is complete and can be saved
  const isConditionValid = useMemo(() => {
    if (!activeCondition) return false;

    // For Calculate Field: skip if-rule validation, only require formula + summary
    if (activeCondition.type === 'Update/Calculate Field' && activeCondition.doField === 'calculate-field') {
      // Must have formula tokens
      if (activeCondition.calculationFormulaTokens.length === 0) return false;
      // Must have summary field (target for result)
      if (!activeCondition.summaryField) return false;
      return true;
    }

    const firstIfRule = activeCondition.ifRules[0];
    // Must have If field
    if (!firstIfRule?.ifField) return false;
    // If field must have a valid dataTypeId (not null or 0)
    const selectedIfField = formFields.find(f => f.id === firstIfRule.ifField);
    if (!selectedIfField?.dataTypeId) return false;
    // Must have State
    if (!firstIfRule.stateField) return false;
    // Must have Value (unless is_null/is_not_null)
    if (!['is_null', 'is_not_null'].includes(firstIfRule.stateField) && !firstIfRule.valueField) return false;
    // Must have Do field
    if (!activeCondition.doField) return false;
    // For Show/Hide: must have target field(s)
    if (isShowHideRule && activeCondition.targetFields.length === 0) return false;
    return true;
  }, [activeCondition, isShowHideRule, formFields]);

  // ── Create-Menu Handlers ─────────────────────────────────
  const handleOpenMenu = (event: React.MouseEvent<HTMLButtonElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchorEl(null);
  };

  const handleSelectRuleType = (option: ConditionType) => {
    const nextCondition = createCondition(option, `Condition ${conditions.length + 1}`);
    setActiveConditionId(nextCondition.id);
    setIsSummaryView(false);
    setHasInitializedView(true); // Prevent useEffect from resetting to summary view
    handleCloseMenu();
  };

  // ── If-Rule Handlers ──────────────────────────────────────
  const handleConditionFieldChange = (
    field: 'doField' | 'targetFields' | 'fromField' | 'toField' | 'summaryField' | 'errorMessageText' | 'warningMessageText',
    value: string | string[]
  ) => {
    if (!activeConditionId) return;
    setConditions(prev => prev.map(condition => (condition.id === activeConditionId ? { ...condition, [field]: value } : condition)));
  };

  const handleIfRuleFieldChange = (ruleIndex: number, field: 'ifField' | 'stateField' | 'valueField', value: string) => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition =>
        condition.id === activeConditionId
          ? {
              ...condition,
              ifRules: condition.ifRules.map((rule, index) => (index === ruleIndex ? { ...rule, [field]: value } : rule)),
            }
          : condition
      )
    );
  };

  const handleAddIfRule = () => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition =>
        condition.id === activeConditionId
          ? {
              ...condition,
              ifRules: [...condition.ifRules, { ifField: '', stateField: '', valueField: '', formulaTokens: [], userDefinedValues: {} }],
            }
          : condition
      )
    );
  };

  const handleRemoveIfRule = (ruleIndex: number) => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition => {
        if (condition.id !== activeConditionId || condition.ifRules.length <= 1) return condition;
        return {
          ...condition,
          ifRules: condition.ifRules.filter((_, index) => index !== ruleIndex),
        };
      })
    );
  };

  const handleIfMatchTypeChange = (value: 'any' | 'all') => {
    if (!activeConditionId) return;
    setConditions(prev => prev.map(condition => (condition.id === activeConditionId ? { ...condition, ifMatchType: value } : condition)));
  };

  // ── Formula Token Handlers (Calculation) ──────────────────
  // Mirrors the if-rule formula handlers but operates on the rule-level
  // calculationFormulaTokens/calculationUserDefinedValues used by the
  // Update/Calculate → Calculate Field Value flow.
  const handleAddConditionFormulaToken = (token: string) => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition => {
        if (condition.id !== activeConditionId) return condition;
        if (token === 'user-value') {
          const userValueToken = `user-value-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          return {
            ...condition,
            calculationFormulaTokens: [...condition.calculationFormulaTokens, userValueToken],
            calculationUserDefinedValues: {
              ...condition.calculationUserDefinedValues,
              [userValueToken]: '',
            },
          };
        }
        return {
          ...condition,
          calculationFormulaTokens: [...condition.calculationFormulaTokens, token],
        };
      })
    );
  };

  const handleConditionUserDefinedValueChange = (token: string, value: string) => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition =>
        condition.id === activeConditionId
          ? {
              ...condition,
              calculationUserDefinedValues: {
                ...condition.calculationUserDefinedValues,
                [token]: value,
              },
            }
          : condition
      )
    );
  };

  const handleBackspaceConditionFormulaToken = () => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition => {
        if (condition.id !== activeConditionId || condition.calculationFormulaTokens.length === 0) return condition;
        const lastToken = condition.calculationFormulaTokens[condition.calculationFormulaTokens.length - 1];
        const nextTokens = condition.calculationFormulaTokens.slice(0, -1);
        if (!lastToken.startsWith('user-value-')) {
          return { ...condition, calculationFormulaTokens: nextTokens };
        }
        const { [lastToken]: _removed, ...remainingValues } = condition.calculationUserDefinedValues;
        return {
          ...condition,
          calculationFormulaTokens: nextTokens,
          calculationUserDefinedValues: remainingValues,
        };
      })
    );
  };

  const handleClearConditionFormulaTokens = () => {
    if (!activeConditionId) return;
    setConditions(prev =>
      prev.map(condition =>
        condition.id === activeConditionId
          ? {
              ...condition,
              calculationFormulaTokens: [],
              calculationUserDefinedValues: {},
            }
          : condition
      )
    );
  };

  // ── Condition Lifecycle ───────────────────────────────────
  const handleDeleteCondition = async (conditionId: string) => {
    await deleteConditionFromBackend(conditionId);
    // When the active rule is removed, fall back to the first remaining
    // rule (or null). Summary view is also closed if nothing is left.
    if (activeConditionId === conditionId) {
      const remaining = conditions.filter(c => c.id !== conditionId);
      setActiveConditionId(remaining[0]?.id ?? null);
      if (remaining.length === 0) {
        setIsSummaryView(false);
      }
    }
  };

  // ── Save Handler ─────────────────────────────────────────
  const handleSaveCurrentCondition = async () => {
    if (!activeCondition) return;
    await saveCondition(activeCondition as ConditionItemWithRuleId);
  };

  const handleCloneCondition = (conditionId: string) => {
    setConditions(prev => {
      const source = prev.find(condition => condition.id === conditionId);
      if (!source) return prev;
      const cloned: ConditionItem = {
        ...source,
        id: `condition-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: `${source.name} Copy`,
        // Clones always start enabled — a disabled source should not
        // silently produce another disabled rule.
        isDisabled: false,
      };
      return [...prev, cloned];
    });
  };

  const handleToggleConditionDisabled = async (conditionId: string) => {
    const condition = conditions.find(c => c.id === conditionId);
    if (!condition) return;

    // Toggle the disabled state
    const updatedCondition = { ...condition, isDisabled: !condition.isDisabled };

    // Update local state first for immediate UI feedback
    setConditions(prev => prev.map(c => (c.id === conditionId ? updatedCondition : c)));

    // Persist to backend (isActive is the inverse of isDisabled)
    try {
      await saveCondition(updatedCondition);
    } catch {
      // Revert on error
      setConditions(prev => prev.map(c => (c.id === conditionId ? condition : c)));
    }
  };

  // ── Drag & Drop (reorder) ─────────────────────────────────
  const handleDragStart = (conditionId: string) => {
    setDraggedConditionId(conditionId);
  };

  const handleDropOnCondition = (targetConditionId: string) => {
    if (!draggedConditionId || draggedConditionId === targetConditionId) return;

    setConditions(prev => {
      const sourceIndex = prev.findIndex(condition => condition.id === draggedConditionId);
      const targetIndex = prev.findIndex(condition => condition.id === targetConditionId);
      if (sourceIndex === -1 || targetIndex === -1) return prev;

      const reordered = [...prev];
      const [movedItem] = reordered.splice(sourceIndex, 1);
      reordered.splice(targetIndex, 0, movedItem);
      return reordered;
    });

    setDraggedConditionId(null);
  };

  // ── Condition Actions Menu & Rename ───────────────────────
  const handleOpenConditionActionsMenu = (event: React.MouseEvent<HTMLButtonElement>, conditionId: string) => {
    setConditionActionsAnchorEl(event.currentTarget);
    setConditionActionsId(conditionId);
  };

  const handleCloseConditionActionsMenu = () => {
    setConditionActionsAnchorEl(null);
    setConditionActionsId(null);
  };

  const handleRenameCondition = () => {
    if (!conditionActionsId) return;
    const currentCondition = conditions.find(condition => condition.id === conditionActionsId);
    setRenamingConditionId(conditionActionsId);
    setRenameInputValue(currentCondition?.name ?? '');
    handleCloseConditionActionsMenu();
  };

  const handleConfirmRenameCondition = () => {
    if (!renamingConditionId) return;
    const nextName = renameInputValue.trim();
    if (!nextName) return;
    setConditions(prev => prev.map(condition => (condition.id === renamingConditionId ? { ...condition, name: nextName } : condition)));
    setRenamingConditionId(null);
    setRenameInputValue('');
  };

  const handleDeleteFromActionsMenu = () => {
    if (!conditionActionsId) return;
    handleDeleteCondition(conditionActionsId);
    handleCloseConditionActionsMenu();
  };

  const handleToggleDisabledFromActionsMenu = () => {
    if (!conditionActionsId) return;
    handleToggleConditionDisabled(conditionActionsId);
    handleCloseConditionActionsMenu();
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <>
      <Card
        sx={{
          borderRadius: '20px',
          boxShadow: 0,
          border: theme => `1px solid ${theme.palette.divider}`,
          height: hasConditions ? 'calc(100vh - 306px)' : 'calc(100vh - 244px)',
        }}
      >
        <CardContent sx={{ p: '16px', height: '100%', '&:last-child': { pb: '16px' } }}>
          <Stack spacing={3} sx={{ height: '100%' }}>
            {isLoading ? (
              <Stack justifyContent='center' alignItems='center' sx={{ flex: 1 }}>
                <CircularProgress />
              </Stack>
            ) : !hasConditions ? (
              <Stack justifyContent='center' alignItems='center' gap={2} width='100%' sx={{ flex: 1 }}>
                <Box display='flex' alignItems='center' flexDirection='column' gap={2}>
                  <Stack direction='row' alignItems='center' gap={1} sx={{ '& svg path': { fill: 'text.secondary' } }}>
                    <FontAwesomeIcon icon={faFileExclamation} size='3x' />
                  </Stack>
                  <Box display='flex' flexDirection='column' alignItems='center' gap={0.5}>
                    <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: 600 }}>
                      No conditions configured yet
                    </Typography>
                    <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                      Add a condition to define when a field should be shown, hidden, updated, or have an error/warning message.
                    </Typography>
                  </Box>
                  <Button
                    id='create-condition-button'
                    variant='contained'
                    startIcon={<AddIcon fontSize='small' />}
                    endIcon={<KeyboardArrowDownIcon fontSize='small' />}
                    onClick={handleOpenMenu}
                    sx={{ borderRadius: '12px', fontWeight: 600, px: 2.5 }}
                  >
                    Add Condition
                  </Button>
                </Box>
              </Stack>
            ) : (
              <Stack direction={{ xs: 'column', lg: 'row' }} spacing={3} alignItems='flex-start' sx={{ flex: 1 }}>
                <Stack sx={{ width: { xs: '100%', lg: 200 } }} spacing={1.5}>
                  <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ px: 0.5 }}>
                    <Typography
                      variant='h6'
                      onClick={() => confirmNavigationIfDirty(() => setIsSummaryView(true))}
                      sx={{ color: isSummaryView ? 'primary.main' : 'text.secondary', fontWeight: isSummaryView ? 700 : 500, cursor: 'pointer' }}
                    >
                      Conditions
                    </Typography>
                    <IconButton
                      id='create-condition-button'
                      onClick={handleOpenMenu}
                      size='small'
                      sx={{
                        bgcolor: 'primary.main',
                        color: 'common.white',
                        width: 24,
                        height: 24,
                        '&:hover': { bgcolor: 'primary.dark' },
                      }}
                    >
                      <AddIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Stack>
                  <Divider sx={{ my: 1.5 }} />

                  {/* <TextField
                    size='small'
                    variant='outlined'
                    placeholder='Search'
                    value={conditionSearchQuery}
                    onChange={event => setConditionSearchQuery(event.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>
                          <SearchIcon fontSize='small' />
                        </InputAdornment>
                      ),
                    }}
                  /> */}

                  {conditions.map(condition => {
                    const index = conditions.findIndex(item => item.id === condition.id);
                    const isActive = !isSummaryView && condition.id === activeConditionId;
                    const isRenaming = renamingConditionId === condition.id;
                    return (
                      <Stack key={condition.id} spacing={0.25} sx={{ width: '100%', position: 'relative' }}>
                        {isRenaming ? (
                          <>
                            <TextField
                              size='small'
                              value={renameInputValue}
                              onChange={event => setRenameInputValue(event.target.value)}
                              onKeyDown={event => {
                                if (event.key === 'Enter') {
                                  event.preventDefault();
                                  handleConfirmRenameCondition();
                                }
                              }}
                              autoFocus
                              sx={{ flex: 1, '& .MuiInputBase-input': { pt: 0.5 } }}
                            />
                            <IconButton size='small' color='primary' onClick={handleConfirmRenameCondition} sx={{ position: 'absolute', right: 4 }}>
                              <CheckIcon fontSize='small' />
                            </IconButton>
                          </>
                        ) : (
                          <>
                            <Box
                              sx={{
                                width: '100%',
                                display: 'flex',
                                flexDirection: 'row',
                                position: 'relative',
                                '& .condition-actions-btn': {
                                  opacity: 0,
                                  position: 'absolute',
                                  right: 4,
                                  top: 4,
                                  pointerEvents: 'none',
                                },
                                '&:hover .condition-actions-btn': {
                                  opacity: 1,
                                  pointerEvents: 'auto',
                                },
                              }}
                            >
                              <Button
                                size='small'
                                variant={isActive ? 'contained' : 'outlined'}
                                onClick={() => {
                                  confirmNavigationIfDirty(() => {
                                    setActiveConditionId(condition.id);
                                    setIsSummaryView(false);
                                  });
                                }}
                                sx={{
                                  borderRadius: '999px',
                                  px: 2,
                                  py: 0.75,
                                  fontWeight: 600,
                                  fontSize: '0.875rem',
                                  justifyContent: 'center',
                                  width: '100%',
                                  textTransform: 'none',
                                  ...(condition.isDisabled
                                    ? {
                                        bgcolor: 'action.disabledBackground',
                                        color: 'text.disabled',
                                        borderColor: 'action.disabledBackground',
                                        '&:hover': {
                                          bgcolor: 'action.disabledBackground',
                                          borderColor: 'action.disabledBackground',
                                        },
                                      }
                                    : {}),
                                }}
                              >
                                {condition.name || `Condition ${index + 1}`}
                              </Button>
                              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.25 }}>
                                <IconButton
                                  size='small'
                                  className='condition-actions-btn'
                                  onClick={event => handleOpenConditionActionsMenu(event, condition.id)}
                                  sx={{
                                    transition: 'opacity 0.2s ease-in-out',
                                    ...(condition.isDisabled ? { color: 'text.disabled' } : isActive ? { color: 'common.white' } : {}),
                                  }}
                                >
                                  <MoreVertIcon fontSize='small' />
                                </IconButton>
                              </Box>
                            </Box>
                          </>
                        )}
                      </Stack>
                    );
                  })}
                </Stack>

                <Divider orientation='vertical' flexItem sx={{ display: { xs: 'none', lg: 'block' } }} />

                <Stack spacing={2.5} sx={{ flex: 1, width: '100%' }}>
                  {isSummaryView ? (
                    <Stack spacing={2}>
                      <Stack direction='row' justifyContent='space-between' alignItems='center'>
                        <Typography variant='h6'>Condition Summary</Typography>
                        <TextField
                          size='small'
                          variant='outlined'
                          placeholder='Search'
                          value={conditionSearchQuery}
                          onChange={event => setConditionSearchQuery(event.target.value)}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position='start'>
                                <SearchIcon fontSize='small' />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Stack>
                      <Scrollbar sx={{ height: 'calc(100vh - 390px)' }}>
                        <Stack spacing={2}>
                          {filteredSummaryConditions.map(condition => {
                            const index = conditions.findIndex(item => item.id === condition.id);
                            return (
                              <Box
                                key={condition.id}
                                draggable
                                onDragStart={() => handleDragStart(condition.id)}
                                onDragOver={event => event.preventDefault()}
                                onDrop={() => handleDropOnCondition(condition.id)}
                                onDragEnd={() => setDraggedConditionId(null)}
                                sx={{
                                  border: theme => `1px solid ${theme.palette.grey[300]}`,
                                  backgroundColor: 'grey.100',
                                  borderRadius: 1.5,
                                  p: 2,
                                  opacity: condition.isDisabled ? 0.6 : 1,
                                  cursor: 'move',
                                  transition: 'all 0.2s ease-in-out',
                                  '&:hover': {
                                    backgroundColor: 'grey.200',
                                  },
                                }}
                              >
                                <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mb: 1 }}>
                                  <Stack direction='row' alignItems='center' spacing={1}>
                                    <Typography variant='subtitle2'>{condition.name || `Condition ${index + 1}`}</Typography>
                                    {condition.isDisabled ? <Chip label='Disabled' size='small' color='default' /> : null}
                                  </Stack>
                                  <Stack direction='row' spacing={0.5}>
                                    <IconButton
                                      size='small'
                                      onClick={() => {
                                        confirmNavigationIfDirty(() => {
                                          setActiveConditionId(condition.id);
                                          setIsSummaryView(false);
                                        });
                                      }}
                                      sx={{
                                        color: 'text.secondary',
                                        '&:hover': { color: 'info.main' },
                                      }}
                                    >
                                      <EditOutlinedIcon fontSize='small' />
                                    </IconButton>
                                    {/* Clone functionality temporarily disabled
                                    <IconButton
                                      size='small'
                                      onClick={() => handleCloneCondition(condition.id)}
                                      sx={{
                                        color: 'text.secondary',
                                        '&:hover': { color: 'success.main' },
                                      }}
                                    >
                                      <ContentCopyOutlinedIcon fontSize='small' />
                                    </IconButton>
                                    */}
                                    <IconButton
                                      size='small'
                                      onClick={() => handleDeleteCondition(condition.id)}
                                      sx={{
                                        color: 'text.secondary',
                                        '&:hover': { color: 'error.main' },
                                      }}
                                    >
                                      <DeleteOutlineOutlinedIcon fontSize='small' />
                                    </IconButton>
                                    <IconButton size='small' onClick={() => handleToggleConditionDisabled(condition.id)}>
                                      <BlockOutlinedIcon fontSize='small' />
                                    </IconButton>
                                  </Stack>
                                </Stack>
                                <Typography variant='body2' color='text.secondary'>
                                  Type: {condition.type}
                                </Typography>
                                {condition.type === 'Update/Calculate Field' ? (
                                  // For Update/Calculate, show Formula and Summary field
                                  <>
                                    <Typography variant='body2' color='text.secondary'>
                                      {(() => {
                                        // Build formula display from tokens
                                        const formulaDisplay = condition.calculationFormulaTokens.length > 0
                                          ? condition.calculationFormulaTokens.map(token => {
                                              if (token.startsWith('user-value-')) {
                                                return condition.calculationUserDefinedValues[token] || '?';
                                              }
                                              const field = formFields.find(f => f.id === token);
                                              return field ? (field.displayName || field.fieldName) : token;
                                            }).join(' ')
                                          : 'Not set';
                                        return `Formula: ${formulaDisplay}`;
                                      })()}
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                      {(() => {
                                        const summaryField = formFields.find(f => f.id === condition.summaryField);
                                        const summaryName = summaryField ? `${summaryField.sectionName} - ${summaryField.displayName || summaryField.fieldName}` : 'Not set';
                                        return `Summary Field: ${summaryName}`;
                                      })()}
                                    </Typography>
                                  </>
                                ) : (
                                  // For Show/Hide and Error/Warning, show If/State/Value
                                  <>
                                    <Typography variant='body2' color='text.secondary'>
                                      {(() => {
                                        const ifFieldId = condition.ifRules[0]?.ifField;
                                        const ifField = formFields.find(f => f.id === ifFieldId);
                                        const ifFieldName = ifField ? `${ifField.sectionName} - ${ifField.displayName || ifField.fieldName}` : 'Not set';
                                        const stateLabels: Record<string, string> = {
                                          equals: 'Equals',
                                          not_equals: 'Not Equals',
                                          in: 'Contains',
                                          not_in: 'Not Contains',
                                          is_null: 'Is Empty',
                                          is_not_null: 'Not Empty',
                                        };
                                        const stateField = condition.ifRules[0]?.stateField;
                                        const stateLabel = stateField ? (stateLabels[stateField] || stateField) : 'Not set';
                                        return `If: ${ifFieldName} | State: ${stateLabel}`;
                                      })()}
                                    </Typography>
                                    <Typography variant='body2' color='text.secondary'>
                                      {(() => {
                                        const doLabels: Record<string, string> = {
                                          'show-field': 'Show Field',
                                          'hide-field': 'Hide Field',
                                          'error-text': 'Error Text',
                                          'warning-text': 'Warning Text',
                                        };
                                        const doLabel = condition.doField ? (doLabels[condition.doField] || condition.doField) : 'Not set';

                                        if (condition.type === 'Error/Warning Text') {
                                          // For Error/Warning, show Target and Value
                                          const targetFieldId = condition.targetFields[0];
                                          const targetField = formFields.find(f => f.id === targetFieldId);
                                          const targetFieldName = targetField ? `${targetField.sectionName} - ${targetField.displayName || targetField.fieldName}` : 'Not set';
                                          const valueField = condition.ifRules[0]?.valueField || 'Not set';
                                          return `Target: ${targetFieldName} | Value: ${valueField} | Do: ${doLabel}`;
                                        }

                                        // For Show/Hide
                                        const valueField = condition.ifRules[0]?.valueField || 'Not set';
                                        return `Value: ${valueField} | Do: ${doLabel}`;
                                      })()}
                                    </Typography>
                                  </>
                                )}
                              </Box>
                            );
                          })}
                        </Stack>
                      </Scrollbar>
                    </Stack>
                  ) : (
                    <>
                      <Stack direction='column' spacing={0.5}>
                        <Stack direction='row' spacing={1} alignItems='center' color='primary.main'>
                          {isShowHideRule ? (
                            <VisibilityOutlinedIcon fontSize='small' />
                          ) : isUpdateCalculateRule ? (
                            <CalculateOutlinedIcon fontSize='small' />
                          ) : (
                            <WarningAmberOutlinedIcon fontSize='small' />
                          )}
                          <Typography variant='h6'>
                            {isShowHideRule ? 'Show/Hide Fields' : isUpdateCalculateRule ? 'Update/Calculate Fields' : 'Error/Warning Fields'}
                          </Typography>
                        </Stack>
                        <Typography variant='body2' color='text.secondary'>
                          {isShowHideRule
                            ? 'Change visibility of fields depending on the condition.'
                            : isUpdateCalculateRule
                              ? "Copy a field's value or perform complex calculations."
                              : 'Configure field-level validation or trigger error/warning messages.'}
                        </Typography>
                      </Stack>

                      <Stack spacing={2.5} sx={{ width: '100%' }}>
                        <Scrollbar sx={{ maxHeight: 'calc(100vh - 408px)' }}>
                          {/* If/State/Value section - hidden for Calculate Field Value */}
                          {!(isUpdateCalculateRule && normalizedDoValue === 'calculate-field') && activeCondition?.ifRules.map((rule, ruleIndex) => {
                            const totalIfRules = activeCondition.ifRules.length;
                            const isLastIfRule = ruleIndex === totalIfRules - 1;
                            return (
                              <Stack key={`if-rule-${ruleIndex}`} spacing={2.5} sx={{ mb: isLastIfRule ? 0 : 2 }}>
                                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems='flex-start'>
                                  <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>If</Typography>
                                  <Box sx={{ flex: 1 }}>
                                    <FormControl fullWidth variant='filled'>
                                      <InputLabel id={`if-field-label-${ruleIndex}`}>Please select</InputLabel>
                                      <Select
                                        labelId={`if-field-label-${ruleIndex}`}
                                        value={rule.ifField}
                                        onChange={e => handleIfRuleFieldChange(ruleIndex, 'ifField', e.target.value)}
                                      >
                                        {/* Error/Warning only allows numeric and date fields */}
                                        {(isErrorWarningRule ? validationIfFieldOptions : targetFieldOptions).map(field => (
                                          <MenuItem key={field.value} value={field.value}>
                                            {field.label}
                                          </MenuItem>
                                        ))}
                                      </Select>
                                    </FormControl>
                                    <Typography variant='caption' color='text.secondary'>
                                      {isErrorWarningRule
                                        ? 'Select a numeric or date field to validate.'
                                        : 'Select a field to implement the branching logic.'}
                                    </Typography>
                                  </Box>
                                  {/* Add/Remove if-rule buttons - commented out for now
                                  {isLastIfRule ? (
                                    <Stack direction='row' spacing={0.5} sx={{ mt: '14px !important' }}>
                                      <IconButton
                                        size='small'
                                        color='primary'
                                        onClick={handleAddIfRule}
                                        aria-label='add if rule'
                                        sx={{ border: theme => `1px solid ${theme.palette.divider}` }}
                                      >
                                        <AddIcon fontSize='small' />
                                      </IconButton>
                                      {totalIfRules > 1 ? (
                                        <IconButton
                                          size='small'
                                          onClick={() => handleRemoveIfRule(ruleIndex)}
                                          aria-label='remove if rule'
                                          sx={{ border: theme => `1px solid ${theme.palette.divider}` }}
                                        >
                                          <RemoveIcon fontSize='small' />
                                        </IconButton>
                                      ) : null}
                                    </Stack>
                                  ) : null}
                                  */}
                                </Stack>

                                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                  <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>State</Typography>
                                      <Box sx={{ flex: 1 }}>
                                        <FormControl fullWidth variant='filled' disabled={!rule.ifField}>
                                          <InputLabel id={`state-field-label-${ruleIndex}`}>Please select</InputLabel>
                                          <Select
                                            labelId={`state-field-label-${ruleIndex}`}
                                            value={rule.stateField}
                                            onChange={e => handleIfRuleFieldChange(ruleIndex, 'stateField', e.target.value)}
                                          >
                                            {(() => {
                                              // Get data type of selected If field
                                              const selectedIfField = formFields.find(f => f.id === rule.ifField);
                                              const dataTypeId = selectedIfField?.dataTypeId;

                                              // File types: only is_null/is_not_null (Image=5, Document=6, Media=10, BarCode=15)
                                              const fileTypeIds = [DataTypeEnum.Image, DataTypeEnum.Document, DataTypeEnum.Media, DataTypeEnum.BarCode];
                                              const isFileType = dataTypeId && fileTypeIds.includes(dataTypeId);

                                              // Text types: include contains/not contains (Text=1, Notes=11)
                                              const textTypeIds = [DataTypeEnum.Text, DataTypeEnum.Notes];
                                              const isTextType = dataTypeId && textTypeIds.includes(dataTypeId);

                                              if (isErrorWarningRule) {
                                                // Validation operators for Error/Warning
                                                return [
                                                  <MenuItem key='equals' value='equals'>Equals</MenuItem>,
                                                  <MenuItem key='not_equals' value='not_equals'>Not Equals</MenuItem>,
                                                  <MenuItem key='greater_than' value='greater_than'>Greater Than</MenuItem>,
                                                  <MenuItem key='less_than' value='less_than'>Less Than</MenuItem>,
                                                  <MenuItem key='before' value='before'>Before</MenuItem>,
                                                  <MenuItem key='after' value='after'>After</MenuItem>,
                                                  <MenuItem key='is_null' value='is_null'>Is Empty</MenuItem>,
                                                  <MenuItem key='is_not_null' value='is_not_null'>Not Empty</MenuItem>,
                                                ];
                                              }

                                              // Show/Hide: dynamic based on field type
                                              if (isFileType) {
                                                // File types: only empty checks
                                                return [
                                                  <MenuItem key='is_null' value='is_null'>Is Empty</MenuItem>,
                                                  <MenuItem key='is_not_null' value='is_not_null'>Not Empty</MenuItem>,
                                                ];
                                              }

                                              if (isTextType) {
                                                // Text types: all operators including contains
                                                return [
                                                  <MenuItem key='equals' value='equals'>Equals</MenuItem>,
                                                  <MenuItem key='not_equals' value='not_equals'>Not Equals</MenuItem>,
                                                  <MenuItem key='in' value='in'>Contains</MenuItem>,
                                                  <MenuItem key='not_in' value='not_in'>Not Contains</MenuItem>,
                                                  <MenuItem key='is_null' value='is_null'>Is Empty</MenuItem>,
                                                  <MenuItem key='is_not_null' value='is_not_null'>Not Empty</MenuItem>,
                                                ];
                                              }

                                              // Value types (number, date, dropdown, etc.): equals/not equals + empty
                                              return [
                                                <MenuItem key='equals' value='equals'>Equals</MenuItem>,
                                                <MenuItem key='not_equals' value='not_equals'>Not Equals</MenuItem>,
                                                <MenuItem key='is_null' value='is_null'>Is Empty</MenuItem>,
                                                <MenuItem key='is_not_null' value='is_not_null'>Not Empty</MenuItem>,
                                              ];
                                            })()}
                                          </Select>
                                        </FormControl>
                                        <Typography variant='caption' color='text.secondary'>
                                          {isShowHideRule
                                            ? 'Select the field state against which the logic is evaluated.'
                                            : isErrorWarningRule
                                              ? 'Select the comparison operator for validation.'
                                              : 'Select the field state during which the logic is applied.'}
                                        </Typography>
                                      </Box>
                                    </Stack>

                                {/* Error/Warning: Target field (where error is shown) */}
                                {isErrorWarningRule && (
                                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                    <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>Target</Typography>
                                    <Box sx={{ flex: 1 }}>
                                      <FormControl fullWidth variant='filled' disabled={!rule.stateField}>
                                        <InputLabel id={`target-field-label-${ruleIndex}`}>Please select</InputLabel>
                                        <Select
                                          labelId={`target-field-label-${ruleIndex}`}
                                          value={activeCondition?.targetFields[0] ?? ''}
                                          onChange={e => handleConditionFieldChange('targetFields', [e.target.value])}
                                        >
                                          {targetFieldOptions.map(option => (
                                            <MenuItem key={option.value} value={option.value}>
                                              {option.label}
                                            </MenuItem>
                                          ))}
                                        </Select>
                                      </FormControl>
                                      <Typography variant='caption' color='text.secondary'>
                                        Select the field where the error/warning message will be shown.
                                      </Typography>
                                    </Box>
                                  </Stack>
                                )}

                                {/* Value field - hidden for is_null/is_not_null states */}
                                {!['is_null', 'is_not_null'].includes(rule.stateField) && (
                                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                    <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>Value</Typography>
                                    <Box sx={{ flex: 1 }}>
                                      {(() => {
                                        const selectedField = formFields.find(f => f.id === rule.ifField);
                                        const dropdownValues = selectedField?.dropdownGroup?.values ?? [];
                                        const hasDropdownOptions = dropdownValues.length > 0 && !isErrorWarningRule;

                                        if (hasDropdownOptions) {
                                          return (
                                            <FormControl fullWidth variant='filled' disabled={!rule.stateField}>
                                              <InputLabel id={`value-field-label-${ruleIndex}`}>Please select</InputLabel>
                                              <Select
                                                labelId={`value-field-label-${ruleIndex}`}
                                                value={rule.valueField}
                                                onChange={e => handleIfRuleFieldChange(ruleIndex, 'valueField', e.target.value)}
                                              >
                                                {dropdownValues.map(option => (
                                                  <MenuItem key={option.id} value={option.value}>
                                                    {option.displayText || option.value}
                                                  </MenuItem>
                                                ))}
                                              </Select>
                                            </FormControl>
                                          );
                                        }

                                        return (
                                          <TextField
                                            fullWidth
                                            variant='filled'
                                            label='Enter value'
                                            value={rule.valueField}
                                            onChange={e => handleIfRuleFieldChange(ruleIndex, 'valueField', e.target.value)}
                                            disabled={!rule.stateField}
                                          />
                                        );
                                      })()}
                                      <Typography variant='caption' color='text.secondary'>
                                        {isErrorWarningRule
                                          ? 'Enter the value to compare against.'
                                          : (formFields.find(f => f.id === rule.ifField)?.dropdownGroup?.values?.length ? 'Select the value to compare against.' : 'Enter the value to compare against.')}
                                      </Typography>
                                    </Box>
                                  </Stack>
                                )}

                              </Stack>
                            );
                          })}

                          {/* Hide if-match section for Calculate Field */}
                          {!(isUpdateCalculateRule && normalizedDoValue === 'calculate-field') && activeCondition && activeCondition.ifRules.length > 1 ? (
                            <Box
                              sx={{
                                borderRadius: '8px',
                                bgcolor: 'primary.main',
                                color: 'common.white',
                                px: 2,
                                py: 1.5,
                                my: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                                fontWeight: 700,
                                textTransform: 'uppercase',
                              }}
                            >
                              <Typography variant='body2' sx={{ color: 'inherit', fontWeight: 700 }}>
                                If
                              </Typography>
                              <FormControl hiddenLabel size='small' variant='filled' sx={{ minWidth: 86, bgcolor: 'common.white', borderRadius: 1 }}>
                                <Select
                                  value={activeCondition.ifMatchType}
                                  onChange={e => handleIfMatchTypeChange(e.target.value as 'any' | 'all')}
                                  disableUnderline
                                  sx={{ fontWeight: 700, textTransform: 'none' }}
                                >
                                  <MenuItem value='any'>Any</MenuItem>
                                  <MenuItem value='all'>All</MenuItem>
                                </Select>
                              </FormControl>
                              <Typography variant='body2' sx={{ color: 'inherit', fontWeight: 700 }}>
                                of the "if" rules are matched, then
                              </Typography>
                            </Box>
                          ) : null}

                          {/* Hide divider for Calculate Field since there's no if-section */}
                          {!(isUpdateCalculateRule && normalizedDoValue === 'calculate-field') && <Divider sx={{ mt: 1, mb: 1.5 }} />}

                          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: isUpdateCalculateRule && normalizedDoValue ? 1 : 2 }}>
                            <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>Do</Typography>
                            <Box sx={{ flex: 1 }}>
                              <FormControl
                                fullWidth
                                variant='filled'
                                disabled={(() => {
                                  // For Update/Calculate rules, Do dropdown is always enabled
                                  if (isUpdateCalculateRule) return false;
                                  const ifFieldId = activeCondition?.ifRules[0]?.ifField;
                                  if (!ifFieldId) return true;
                                  const state = activeCondition?.ifRules[0]?.stateField;
                                  if (!state) return true;
                                  if (['is_null', 'is_not_null'].includes(state)) return false;
                                  return !activeCondition?.ifRules[0]?.valueField;
                                })()}
                              >
                                <InputLabel id='do-field-label'>Please select</InputLabel>
                                <Select
                                  labelId='do-field-label'
                                  value={normalizedDoValue}
                                  onChange={e => handleConditionFieldChange('doField', e.target.value)}
                                >
                                  {activeDoOptions.map(option => (
                                    <MenuItem key={option.value} value={option.value}>
                                      {option.label}
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>
                              <Typography variant='caption' color='text.secondary'>
                                {isShowHideRule
                                  ? 'Choose whether to Show/Hide fields.'
                                  : isUpdateCalculateRule
                                    ? 'Choose whether to Update/Calculate fields.'
                                    : 'Select the action.'}
                              </Typography>
                            </Box>
                          </Stack>

                          {isShowHideRule && normalizedDoValue ? (
                            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 0.5 }}>
                              <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>Field(s)</Typography>
                              <Box sx={{ flex: 1 }}>
                                <FormControl fullWidth variant='filled'>
                                  <InputLabel id='target-fields-label'>Please select</InputLabel>
                                  <Select
                                    labelId='target-fields-label'
                                    multiple
                                    value={activeCondition?.targetFields ?? []}
                                    onChange={e =>
                                      handleConditionFieldChange(
                                        'targetFields',
                                        typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value
                                      )
                                    }
                                    renderValue={selected => (
                                      <Stack direction='row' spacing={0.5} flexWrap='wrap' useFlexGap>
                                        {(selected as string[]).map(fieldId => {
                                          const fieldOption = targetFieldOptions.find(f => f.value === fieldId);
                                          return <Chip key={fieldId} label={fieldOption?.label || fieldId} size='small' />;
                                        })}
                                      </Stack>
                                    )}
                                  >
                                    {availableTargetFieldOptions.map(field => (
                                      <MenuItem key={field.value} value={field.value}>
                                        {field.label}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                                <Typography variant='caption' color='text.secondary'>
                                  Target field(s)
                                </Typography>
                              </Box>
                            </Stack>
                          ) : null}

                          {isUpdateCalculateRule && normalizedDoValue === 'update-field' ? (
                            <>
                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>From</Typography>
                                <Box sx={{ flex: 1 }}>
                                  <FormControl fullWidth variant='filled'>
                                    <InputLabel id='from-field-label'>Please select</InputLabel>
                                    <Select
                                      labelId='from-field-label'
                                      value={activeCondition?.fromField ?? ''}
                                      onChange={e => handleConditionFieldChange('fromField', e.target.value)}
                                    >
                                      {targetFieldOptions.map(field => (
                                        <MenuItem key={field.value} value={field.value}>
                                          {field.label}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  </FormControl>
                                  <Typography variant='caption' color='text.secondary'>
                                    Select a field to copy value from
                                  </Typography>
                                </Box>
                              </Stack>
                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 0.5 }}>
                                <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>To</Typography>
                                <Box sx={{ flex: 1 }}>
                                  <FormControl fullWidth variant='filled'>
                                    <InputLabel id='to-field-label'>Please select</InputLabel>
                                    <Select
                                      labelId='to-field-label'
                                      value={activeCondition?.toField ?? ''}
                                      onChange={e => handleConditionFieldChange('toField', e.target.value)}
                                    >
                                      {targetFieldOptions.map(field => (
                                        <MenuItem key={field.value} value={field.value}>
                                          {field.label}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  </FormControl>
                                  <Typography variant='caption' color='text.secondary'>
                                    Select a field to paste value in
                                  </Typography>
                                </Box>
                              </Stack>
                            </>
                          ) : null}

                          {isUpdateCalculateRule && normalizedDoValue === 'calculate-field' ? (
                            <Stack spacing={2.5}>
                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>Formula</Typography>
                                <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5} sx={{ flex: 1 }}>
                                  <Box
                                    sx={{
                                      flex: 1,
                                      minHeight: 150,
                                      border: theme => `1px solid ${theme.palette.divider}`,
                                      borderRadius: 1,
                                      p: 1.5,
                                      bgcolor: '#F7F6FF',
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        minHeight: 120,
                                        height: '100%',
                                        border: theme => `1px solid ${theme.palette.divider}`,
                                        borderRadius: 1,
                                        bgcolor: 'common.white',
                                        p: 1,
                                      }}
                                    >
                                      <Stack direction='row' spacing={0.75} flexWrap='wrap' alignItems='center' useFlexGap>
                                        {(activeCondition?.calculationFormulaTokens.length ?? 0) > 0 ? (
                                          activeCondition?.calculationFormulaTokens.map((token, tokenIndex) =>
                                            token.startsWith('user-value-') ? (
                                              <TextField
                                                key={`${token}-${tokenIndex}`}
                                                size='small'
                                                type='number'
                                                value={activeCondition.calculationUserDefinedValues[token] ?? ''}
                                                onChange={e => handleConditionUserDefinedValueChange(token, e.target.value)}
                                                placeholder='0.00'
                                                inputProps={{ step: 'any' }}
                                                sx={{ width: 90, '& .MuiFilledInput-input': { pt: 0.5 } }}
                                              />
                                            ) : (
                                              <Chip
                                                key={`${token}-${tokenIndex}`}
                                                label={getFormulaTokenLabel(token)}
                                                size='small'
                                                color='primary'
                                                variant={formulaOperatorOptions.includes(token) ? 'outlined' : 'filled'}
                                              />
                                            )
                                          )
                                        ) : (
                                          <Typography variant='caption' color='text.secondary'>
                                            Select variables and operators to build your formula.
                                          </Typography>
                                        )}
                                      </Stack>
                                    </Box>
                                  </Box>

                                  <Box
                                    sx={{
                                      width: { xs: '100%', lg: 220 },
                                      border: theme => `1px solid ${theme.palette.divider}`,
                                      borderRadius: 1,
                                      p: 1,
                                      bgcolor: '#F7F6FF',
                                    }}
                                  >
                                    <FormControl
                                      fullWidth
                                      size='small'
                                      variant='filled'
                                      sx={{
                                        mb: 1,
                                        '& .MuiInputLabel-root': { transform: 'translate(12px, 10px) scale(1) !important' },
                                        '& .MuiSelect-select': { py: 1 },
                                      }}
                                    >
                                      <InputLabel id='formula-variable-condition-label'>Add variable</InputLabel>
                                      <Select
                                        labelId='formula-variable-condition-label'
                                        value=''
                                        onChange={e => handleAddConditionFormulaToken(e.target.value)}
                                      >
                                        {variableOptions.map(option => (
                                          <MenuItem key={option.value} value={option.value}>
                                            {option.label}
                                          </MenuItem>
                                        ))}
                                      </Select>
                                    </FormControl>

                                    <Grid container spacing={0.75}>
                                      <Grid item xs={3}>
                                        <Button
                                          variant='outlined'
                                          size='small'
                                          fullWidth
                                          onClick={handleBackspaceConditionFormulaToken}
                                          sx={{ minWidth: 0, px: 0.5, height: '100%' }}
                                        >
                                          <BackspaceOutlinedIcon sx={{ fontSize: 16 }} />
                                        </Button>
                                      </Grid>
                                      {formulaOperatorOptions.map(operator => (
                                        <Grid key={operator} item xs={3}>
                                          <Button
                                            variant='outlined'
                                            size='small'
                                            fullWidth
                                            onClick={() => handleAddConditionFormulaToken(operator)}
                                            sx={{ minWidth: 0, px: 0.5 }}
                                          >
                                            {operator}
                                          </Button>
                                        </Grid>
                                      ))}
                                      <Grid item xs={12}>
                                        <Button variant='outlined' color='error' size='small' fullWidth onClick={handleClearConditionFormulaTokens}>
                                          Clear All
                                        </Button>
                                      </Grid>
                                    </Grid>
                                  </Box>
                                </Stack>
                              </Stack>

                              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                                <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>Summary *</Typography>
                                <Box sx={{ flex: 1 }}>
                                  <FormControl fullWidth variant='filled'>
                                    <InputLabel id='summary-field-label'>Please select</InputLabel>
                                    <Select
                                      labelId='summary-field-label'
                                      value={activeCondition?.summaryField ?? ''}
                                      onChange={e => handleConditionFieldChange('summaryField', e.target.value)}
                                    >
                                      {summaryFieldOptions.map(field => (
                                        <MenuItem key={field.value} value={field.value}>
                                          {field.label}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  </FormControl>
                                  <Typography variant='caption' color='text.secondary'>
                                    Select field for final result
                                  </Typography>
                                </Box>
                              </Stack>
                            </Stack>
                          ) : null}

                          {isErrorWarningRule && normalizedDoValue ? (
                            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mt: 0.5 }}>
                              <Typography sx={{ minWidth: 90, pt: { md: 1.5 }, fontWeight: 500 }}>
                                {normalizedDoValue === 'warning-text' ? 'Warning Text' : 'Error Text'}
                              </Typography>
                              <Box sx={{ flex: 1 }}>
                                <TextField
                                  fullWidth
                                  variant='filled'
                                  sx={{ '& .MuiInputBase-input': { pt: '16px', pb: '17px' } }}
                                  placeholder={normalizedDoValue === 'warning-text' ? 'Warning Text' : 'Error Text'}
                                  value={
                                    normalizedDoValue === 'warning-text'
                                      ? (activeCondition?.warningMessageText ?? '')
                                      : (activeCondition?.errorMessageText ?? '')
                                  }
                                  onChange={e =>
                                    handleConditionFieldChange(
                                      normalizedDoValue === 'warning-text' ? 'warningMessageText' : 'errorMessageText',
                                      e.target.value.slice(0, 100)
                                    )
                                  }
                                />
                                <Typography variant='caption' color='text.secondary' sx={{ display: 'block', textAlign: 'right' }}>
                                  {normalizedDoValue === 'warning-text'
                                    ? (activeCondition?.warningMessageText ?? '').length
                                    : (activeCondition?.errorMessageText ?? '').length}
                                  /100
                                </Typography>
                              </Box>
                            </Stack>
                          ) : null}
                        </Scrollbar>
                      </Stack>
                    </>
                  )}
                </Stack>

                {!isSummaryView ? (
                  <Box
                    sx={{
                      width: { xs: '100%', lg: 320 },
                      borderRadius: '12px',
                      border: theme => `1px dashed ${theme.palette.divider}`,
                      p: 2,
                    }}
                  >
                    <Typography variant='h6' sx={{ mb: 1 }}>
                      How to configure a condition?
                    </Typography>
                    <Typography component='ul' variant='body2' color='text.secondary' sx={{ pl: 2.5, m: 0 }}>
                      {isErrorWarningRule ? (
                        <>
                          <li>Click the '+' button to add conditions</li>
                          <li>
                            Begin by selecting the desired field where you wish to apply conditional logic. The error/warning functionality will be tied to the
                            choices made for this field
                          </li>
                          <li>Determine the state of the selected field that will govern the activation of the error/warning functionality</li>
                          <li>Define the specific value of the input to which this conditional functionality will be applied</li>
                          <li>
                            After defining your selection criteria, the form will dynamically show the error or warning text in response to the set input
                            conditions
                          </li>
                        </>
                      ) : isShowHideRule ? (
                        <>
                          <li>Click the '+' button to add conditions</li>
                          <li>
                            Begin by selecting the desired field where you wish to apply conditional logic. The show/hide functionality will be tied to the
                            choices made for this field
                          </li>
                          <li>Determine the state of the selected field that will govern the activation of the hide/show functionality</li>
                          <li>Define the specific value of the input to which this conditional functionality will be applied</li>
                          <li>After defining your selection criteria, the form will dynamically show or hide fields in response to the set input conditions</li>
                        </>
                      ) : isUpdateCalculateRule ? (
                        <>
                          <li>Click the '+' button to add conditions</li>
                          <li>
                            Begin by selecting the desired field where you wish to apply conditional logic. The update/calculate functionality will be tied to
                            the choices made for this field
                          </li>
                          <li>Determine the state of the selected field that will govern the activation of the update/calculate functionality</li>
                          <li>Define the specific value of the input to which this conditional functionality will be applied</li>
                          <li>
                            After defining your selection criteria, the form will dynamically update or calculate fields in response to the set input conditions
                          </li>
                        </>
                      ) : (
                        <>
                          <li>Click the + button to add conditions</li>
                          <li>Begin by selecting the desired field where you wish to apply conditional logic</li>
                          <li>Determine the state of the selected field that will govern the action</li>
                          <li>Define the specific value of the input to which this conditional functionality will be applied</li>
                          <li>Finally, select the action to dynamically show or hide fields</li>
                        </>
                      )}
                    </Typography>
                  </Box>
                ) : null}
              </Stack>
            )}

            <Menu
              anchorEl={menuAnchorEl}
              open={Boolean(menuAnchorEl)}
              onClose={handleCloseMenu}
              MenuListProps={{ 'aria-labelledby': 'create-condition-button' }}
              PaperProps={{
                sx: {
                  minWidth: 220,
                  border: '1px solid #D2D6DB',
                  boxShadow: '0px 3px 14px 0px rgba(0, 0, 0, 0.08)',
                  mt: 0.5,
                },
              }}
            >
              {createOptions.map(option => (
                <MenuItem key={option} onClick={() => handleSelectRuleType(option)} sx={{ minHeight: 36, py: 0.75, px: 2.5 }}>
                  {option}
                </MenuItem>
              ))}
            </Menu>

            <Menu anchorEl={conditionActionsAnchorEl} open={Boolean(conditionActionsAnchorEl)} onClose={handleCloseConditionActionsMenu}>
              {/* Rename functionality temporarily disabled
              <MenuItem onClick={handleRenameCondition}>Rename</MenuItem>
              */}
              <MenuItem onClick={handleDeleteFromActionsMenu}>Delete</MenuItem>
              <MenuItem onClick={handleToggleDisabledFromActionsMenu}>
                {conditions.find(condition => condition.id === conditionActionsId)?.isDisabled ? 'Enable' : 'Disable'}
              </MenuItem>
            </Menu>
          </Stack>
        </CardContent>
      </Card>
      {/* Save/Cancel buttons - only show when editing a condition (not in summary view) */}
      {hasConditions && !isSummaryView && (
        <Grid container spacing={0} mt={'16px !important'}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Stack display={'flex'} flexDirection={'row'} justifyContent={'flex-end'} gap={2}>
              <Button variant='text' color='inherit' onClick={() => confirmNavigationIfDirty(() => setIsSummaryView(true))}>
                Cancel
              </Button>
              <Button
                variant='contained'
                color='primary'
                onClick={handleSaveCurrentCondition}
                disabled={isSaving || !isDirty || !isConditionValid}
              >
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      )}

      {/* Discard changes confirmation dialog */}
      <Dialog open={showDiscardDialog} onClose={handleCancelDiscard}>
        <DialogTitle>Discard Changes?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved changes. Are you sure you want to discard them?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDiscard} color='inherit'>
            Cancel
          </Button>
          <Button onClick={handleConfirmDiscard} color='error' variant='contained'>
            Discard
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});
