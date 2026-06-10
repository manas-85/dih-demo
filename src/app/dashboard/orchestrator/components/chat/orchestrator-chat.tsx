'use client';

import React, { useRef, useEffect, useCallback, useState, useImperativeHandle, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  Skeleton,
  alpha,
  useTheme,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faPenToSquare, faPlay, faRotateRight, faTrashCan, faXmark } from '@fortawesome/pro-regular-svg-icons';
import { faTrash } from '@fortawesome/pro-light-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { useOrchestratorChat } from '../../hooks/use-orchestrator-chat';
import { useOrchestratorUploads, ATTACH_LIMIT_MESSAGE } from '../../hooks/use-orchestrator-uploads';
import FileDropOverlay from '@/components/file-drop-overlay';
import { ORCHESTRATOR_ACCEPT } from './prompt-input';
import {
  useConversationList,
  useDeleteConversation,
  useInvalidateConversations,
  usePatchConversation,
} from '../../hooks/use-conversations';
import type { ChatMessage, ExecutionMode, TodoItem } from '../../types/orchestrator';
import { useDomainConfig } from '../../domains/context';
import PromptInput, { type PromptInputHandle } from './prompt-input';
import ChatLanding, { type Suggestion as LandingSuggestion } from './chat-landing';
import UserBubble from './user-bubble';
import AssistantBubble from './assistant-bubble';
import ChatToolbar from './chat-toolbar';
import OrchestratorSidePanel, { type PanelTab } from '../panels/orchestrator-side-panel';
import { useAutoScroll } from '../../hooks/use-auto-scroll';
import AllChatsView from '../panels/all-chats-view';
import { ExecutionModeProvider } from './execution-mode-context';
import { HISTORY_INVALIDATION_DELAY_MS, SIDE_PANEL_WIDTH } from '../../constants';
import { preloadDynamicComponents } from '../dynamic/registry';
import { useResponsiveLayout } from '../../hooks/use-responsive-layout';
import { chat } from '../shared/responsive-containers';
import { fluid } from '@/lib/utils/fluid';

/** Module: OrchestratorChat — main chat interface for the orchestrator, supporting SSE streaming, conversation history, plan confirmation, and an extensible context panel. */

// ---------------------------------------------------------------------------
// Static sx constants — extracted to module scope to avoid re-creation on
// every render. Only truly static objects (no theme/props/state deps) live
// here.
// ---------------------------------------------------------------------------

const scrollBtnWrapperSx = {
  position: 'absolute',
  bottom: '100%',
  left: '50%',
  transform: 'translate(-50%, 4px)',
  opacity: 0,
  pointerEvents: 'none',
  transition: 'opacity 0.2s ease, transform 0.2s ease',
  zIndex: 2,
} as const;

const planActionBarSx = {
  mb: 1,
  px: fluid.space(10, 16),
  py: fluid.space(10, 12),
  maxWidth: chat.chatInputMax,
  mx: 'auto',
  borderRadius: fluid.size(10, 12),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: chat.gap,
} as const;

const queuedMessageOuterSx = {
  display: 'flex',
  justifyContent: 'flex-end',
  mb: 1,
  opacity: 0.45,
  filter: 'grayscale(0.6)',
  transition: 'opacity 0.3s ease',
} as const;

// ---------------------------------------------------------------------------
// Extracted sub-component — stable reference for AssistantBubble.inlineExtra
// ---------------------------------------------------------------------------

interface InitialActionsBarProps {
  actions: InitialAction[];
  disabled: boolean;
  executionMode: ExecutionMode;
  theme: Theme;
  onAction: (action: InitialAction) => void;
}

/** Renders action buttons below the initial assistant greeting message. Memoized to avoid re-renders from parent state changes. */
const InitialActionsBar = React.memo<InitialActionsBarProps>(
  ({ actions, disabled, executionMode, theme, onAction }) => {
    const accentPalette =
      executionMode === 'copilot' ? theme.palette.info : theme.palette.primary;

    return (
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          display: 'flex',
          gap: 1,
          flexWrap: 'wrap',
        }}
      >
        {actions.map((action, idx) => (
          <Button
            key={action.value}
            size="small"
            variant={idx === 0 ? 'contained' : 'outlined'}
            disableElevation
            disabled={disabled}
            onClick={() => onAction(action)}
            sx={{
              fontSize: 14,
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: 1.5,
              px: 2,
              ...(idx === 0
                ? {
                    background: accentPalette.main,
                    color: accentPalette.contrastText,
                    '&:hover': { background: accentPalette.dark },
                  }
                : {
                    borderColor: theme.palette.divider,
                    color: theme.palette.text.secondary,
                  }),
            }}
          >
            {action.label}
          </Button>
        ))}
      </Box>
    );
  },
);

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface InitialAction {
  label: string;
  value: string;
}

/** Imperative handle exposing `sendMessage` so parent components can programmatically trigger chat messages. */
export interface OrchestratorChatHandle {
  sendMessage: (text: string) => void;
}

export interface OrchestratorChatProps {
  /** Initial execution mode. Default: 'copilot'. */
  initialExecutionMode?: ExecutionMode;
  /** Hide the copilot/orchestrate toggle next to the send button. Default: false. */
  hideExecutionModeToggle?: boolean;
  /**
   * Render the Copilot/Orchestrate chip in the ChatToolbar's left slot
   * instead of inside the PromptInput. Implies the chip is hidden from the
   * prompt input. Default: false.
   */
  executionModeInToolbar?: boolean;
  /** Show the ChatToolbar (quota, new-conversation, history). Default: true. */
  showToolbar?: boolean;
  /** Hide the "Requests : N left" quota chip in the ChatToolbar. */
  hideQuota?: boolean;
  /**
   * Reset callback shown as a rotate-left icon button in the ChatToolbar.
   * Receives the chat's internal reset function so callers can compose their
   * own reset logic (e.g. also clearing a plan history alongside).
   */
  onReset?: (resetChat: () => void) => void;
  /** Tooltip text for the reset button. Default: "Reset". */
  resetTooltip?: string;
  /**
   * Replace the default ChatToolbar with a caller-supplied node. Renders at
   * the top of the chat column so the toolbar sits inside the chat width
   * (letting the context panel span the full parent height beside it).
   * When provided, `showToolbar` is ignored.
   */
  toolbarSlot?: React.ReactNode;
  /** Enable the history side panel and toggle button. Default: true. */
  showHistory?: boolean;
  /** Show the ChatLanding when no messages exist. Default: true. */
  showChatLanding?: boolean;
  /** Override the default morphing "Orchestrate {workflows}" headline shown by the ChatLanding. */
  landingHeadline?: React.ReactNode;
  /** Override the default suggestion chips shown by the ChatLanding. */
  landingSuggestions?: LandingSuggestion[];
  /** Show the orchestrator plan/todo context panel. Default: true. */
  showContextPanel?: boolean;
  /** Context panel header title. Default: "Context". */
  contextPanelTitle?: string;
  /** Caller-supplied content rendered at the top of the context panel body. */
  contextPanelExtra?: React.ReactNode;
  /** Heading shown above `contextPanelExtra`. */
  contextPanelExtraTitle?: string;
  /** Hide the live plan (todo_update) section inside the context panel. */
  hideContextPanelTodos?: boolean;
  /** Label for the Confirm button in the context panel footer. */
  contextPanelConfirmLabel?: string;
  /** Label for the Cancel button in the context panel footer. */
  contextPanelCancelLabel?: string;
  /** Callback to clear all failed steps from the context panel. */
  onClearFailed?: () => void;
  /** Controlled open state for the context panel. If omitted, managed internally. */
  contextPanelOpen?: boolean;
  /** Called when the panel open state should change (toggle button click). */
  onContextPanelOpenChange?: (open: boolean) => void;
  /** Initial open state when uncontrolled. Default: false. */
  defaultContextPanelOpen?: boolean;
  /** Seed an assistant greeting that appears immediately on mount. */
  initialAssistantMessage?: string;
  /** Action buttons shown below the initial assistant message. Clicking sends the value as a user message. */
  initialActions?: InitialAction[];
  /** Content rendered between messages and the prompt input (e.g. navigation buttons). */
  beforeInput?: React.ReactNode;
  /** Called when the user sends a message or clicks an initial action. Receives the action value when triggered by an initial action button, and the message text. */
  onUserInteract?: (actionValue?: string, messageText?: string) => void;
  /** Ref exposing sendMessage so parent can programmatically send messages. */
  chatRef?: React.Ref<OrchestratorChatHandle>;
  /** Render a close button in the toolbar when provided. */
  onClose?: () => void;
  /** Container height. Default: '100%'. */
  height?: string;
  /** Background CSS value. Default: 'transparent'. */
  background?: string;
  /** Called whenever the messages-remaining quota changes. */
  onMessagesRemainingChange?: (remaining: number | null) => void;
  /** Called when any tool_result SSE event arrives. */
  onToolResult?: (toolName: string, content: string) => void;
  /** Called with the latest `todo_update` todo list. Parent can mirror the
   *  running plan into its own UI (e.g. a workflow tracker). */
  onTodosChange?: (todos: TodoItem[]) => void;
  /** Called whenever the user toggles the execution mode (Copilot/Orchestrate).
   *  Parents that remount this component should persist the value and pass
   *  it back via `initialExecutionMode` so the mode survives resets. */
  onExecutionModeChange?: (mode: ExecutionMode) => void;
  /** Called when a conversation is loaded from history. Parent should clear
   *  any plan-related state (plan history, stepper, context panel). */
  onConversationLoad?: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const OrchestratorChat: React.FC<OrchestratorChatProps> = ({
  initialExecutionMode = 'orchestrate',
  hideExecutionModeToggle = false,
  executionModeInToolbar = false,
  showToolbar = true,
  hideQuota,
  onReset,
  resetTooltip,
  toolbarSlot,
  showHistory = true,
  showChatLanding = true,
  landingHeadline,
  landingSuggestions,
  showContextPanel = true,
  contextPanelTitle,
  contextPanelExtra,
  contextPanelExtraTitle,
  hideContextPanelTodos = false,
  contextPanelConfirmLabel,
  contextPanelCancelLabel,
  onClearFailed,
  contextPanelOpen,
  onContextPanelOpenChange,
  defaultContextPanelOpen = false,
  initialAssistantMessage,
  initialActions,
  beforeInput,
  onUserInteract,
  chatRef,
  onClose,
  height = '100%',
  background = 'transparent',
  onMessagesRemainingChange,
  onToolResult,
  onTodosChange,
  onExecutionModeChange,
  onConversationLoad,
}) => {
  const theme = useTheme();
  const responsive = useResponsiveLayout();
  const { disambiguation: disambigConfig } = useDomainConfig();

  // ---- Chat hook ----------------------------------------------------------

  const {
    messages,
    conversationId,
    isStreaming,
    requiresConfirmation,
    hasDisambiguation,
    messagesRemaining,
    rateLimitRetryAfter,
    conversationBusy,
    executionMode,
    setExecutionMode,
    todos,
    sendMessage,
    stopStreaming,
    isCancelling,
    confirmAction,
    declineAction,
    confirmPlan,
    cancelPlan,
    resumePlan,
    isPlanPaused,
    clearFailedSteps,
    isClearingFailed,
    queuedMessages,
    clearQueue,
    selectDisambiguation,
    resetConversation,
    replayConversation,
    loadChat,
    hasOlderMessages,
    isLoadingOlder,
    fetchOlderMessages,
  } = useOrchestratorChat({
    initialExecutionMode,
    initialAssistantMessage,
    onToolResult,
  });

  // ---- Document upload (single document per conversation) ------------------
  const uploads = useOrchestratorUploads();
  const {
    documentText,
    documentFilename,
    clear: clearAttachments,
    attachments,
    pendingCount: pendingUploadCount,
    addFiles,
    removeAttachment,
    atLimit: attachLimitReached,
  } = uploads;

  // ---- Expose sendMessage to parent via ref ---------------------------------
  useImperativeHandle(chatRef, () => ({ sendMessage }), [sendMessage]);

  // ---- Notify parent of quota changes --------------------------------------
  useEffect(() => {
    onMessagesRemainingChange?.(messagesRemaining);
  }, [messagesRemaining, onMessagesRemainingChange]);

  // ---- Mirror todos to parent (for workflow tracker, etc.) -------------
  useEffect(() => {
    onTodosChange?.(todos);
  }, [todos, onTodosChange]);

  // ---- Plan-action visibility (orchestrate mode) --------------------------
  // The plan-action bar (Execute / Cancel) is shown whenever the plan has
  // ACTIONABLE steps — either freshly queued `pending` items OR `cancelled`
  // items from a previous Stop that the user can resume. We never show
  // while a step is `in_progress` (the backend is mid-execution).
  //
  // Execute on cancelled items asks the backend to flip them back to pending
  // and re-confirm the plan; Cancel drops them from the active plan.
  const canConfirmPlan = useMemo(() => {
    let hasActionable = false;
    for (const t of todos) {
      if (t.status === 'in_progress') return false;
      if (t.status === 'pending' || t.status === 'cancelled') hasActionable = true;
    }
    return hasActionable;
  }, [todos]);

  // ---- Mirror execution mode to parent so it can survive a remount --------
  useEffect(() => {
    onExecutionModeChange?.(executionMode);
  }, [executionMode, onExecutionModeChange]);

  // ---- Clear failed steps — combines API call with parent callback --------
  const hasFailed = useMemo(
    () => executionMode === 'orchestrate' && todos.some((t) => t.status === 'failed'),
    [executionMode, todos],
  );

  const handleClearFailed = useCallback(() => {
    clearFailedSteps();
    onClearFailed?.();
  }, [clearFailedSteps, onClearFailed]);

  // ---- Esc-to-cancel ------------------------------------------------------
  // While the chat is streaming, pressing Escape calls `stopStreaming` —
  // identical to clicking the stop button in the prompt input. In Orchestrate
  // mode this dispatches the backend cancel-batch request; in Copilot it
  // aborts the local SSE stream. The listener is attached only while
  // `isStreaming` is true so it doesn't intercept Esc otherwise (e.g. closing
  // dialogs, dropdowns).
  //
  // `stopStreaming` is accessed via a ref so the effect only re-runs when
  // `isStreaming` changes — not when the function identity changes.
  const stopStreamingRef = useRef(stopStreaming);
  stopStreamingRef.current = stopStreaming;

  useEffect(() => {
    if (!isStreaming) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Don't fight IME composition (e.g. Korean/Japanese input).
      if (e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      stopStreamingRef.current();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isStreaming]);

  // ---- Initial actions state -----------------------------------------------

  const [initialActionsUsed, setInitialActionsUsed] = useState(false);
  const initialMessageId = useRef<string | null>(
    initialAssistantMessage && messages.length > 0 ? messages[0].id : null,
  );

  const handleInitialAction = useCallback(
    (action: InitialAction) => {
      setInitialActionsUsed(true);
      sendMessage(action.label);
      onUserInteract?.(action.value, action.label);
    },
    [sendMessage, onUserInteract],
  );

  // ---- Context panel open state (supports controlled + uncontrolled) ------

  const [uncontrolledPanelOpen, setUncontrolledPanelOpen] = useState(defaultContextPanelOpen);
  const isPanelControlled = contextPanelOpen !== undefined;
  const panelOpen = isPanelControlled ? contextPanelOpen ?? false : uncontrolledPanelOpen;

  const [activeTab, setActiveTab] = useState<PanelTab>('context');
  const [showAllChats, setShowAllChats] = useState(false);
  const cameFromAllChatsRef = useRef(false);

  const closeContextPanel = useCallback(() => {
    if (isPanelControlled) {
      onContextPanelOpenChange?.(false);
    } else {
      setUncontrolledPanelOpen(false);
      onContextPanelOpenChange?.(false);
    }
  }, [isPanelControlled, onContextPanelOpenChange]);

  const openContextPanel = useCallback(() => {
    if (isPanelControlled) {
      onContextPanelOpenChange?.(true);
    } else {
      setUncontrolledPanelOpen(true);
      onContextPanelOpenChange?.(true);
    }
  }, [isPanelControlled, onContextPanelOpenChange]);

  const toggleContextPanel = useCallback(() => {
    if (panelOpen) {
      closeContextPanel();
    } else {
      if (messages.length === 0) setActiveTab('chat');
      openContextPanel();
    }
  }, [panelOpen, closeContextPanel, openContextPanel, messages.length]);

  // Auto-open panel on context tab when todos first appear
  const prevTodosLenRef = useRef(0);
  useEffect(() => {
    if (prevTodosLenRef.current === 0 && todos.length > 0) {
      setActiveTab('context');
      openContextPanel();
    }
    prevTodosLenRef.current = todos.length;
  }, [todos.length, openContextPanel]);

  const historyQuery = useConversationList(showHistory);
  const deleteMutation = useDeleteConversation();
  const invalidateHistory = useInvalidateConversations();
  const patchMutation = usePatchConversation();

  const historyConversations = historyQuery.data?.conversations ?? [];

  const lastRefetchedIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!showHistory) return;
    if (isStreaming) return;
    if (!conversationId) return;
    if (lastRefetchedIdRef.current === conversationId && historyQuery.dataUpdatedAt > 0) return;
    lastRefetchedIdRef.current = conversationId;
    const t = setTimeout(() => invalidateHistory(), HISTORY_INVALIDATION_DELAY_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, isStreaming, showHistory]);

  const [replayingThreadId, setReplayingThreadId] = useState<string | null>(null);

  const deleteConversation = useCallback(
    (threadId: string) => {
      deleteMutation.mutate(threadId);
    },
    [deleteMutation],
  );

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const pendingDeleteAfterRef = useRef<(() => void) | null>(null);

  const requestDeleteConversation = useCallback(
    (threadId: string, afterDelete?: () => void) => {
      setPendingDeleteId(threadId);
      pendingDeleteAfterRef.current = afterDelete ?? null;
    },
    [],
  );

  const confirmPendingDelete = useCallback(() => {
    if (pendingDeleteId) {
      deleteConversation(pendingDeleteId);
      pendingDeleteAfterRef.current?.();
    }
    setPendingDeleteId(null);
    pendingDeleteAfterRef.current = null;
  }, [pendingDeleteId, deleteConversation]);

  const cancelPendingDelete = useCallback(() => {
    setPendingDeleteId(null);
    pendingDeleteAfterRef.current = null;
  }, []);

  const handleOpenAllChats = useCallback(() => {
    setShowAllChats(true);
    closeContextPanel();
  }, [closeContextPanel]);
  const handleCloseAllChats = useCallback(() => setShowAllChats(false), []);

  const handleChatBack = useCallback(() => {
    if (cameFromAllChatsRef.current) {
      cameFromAllChatsRef.current = false;
      resetConversation();
      setShowAllChats(true);
    } else {
      resetConversation();
    }
  }, [resetConversation]);

  const handleNewChatFromAllChats = useCallback(() => {
    setShowAllChats(false);
    resetConversation();
  }, [resetConversation]);

  // ---- Auto-scroll --------------------------------------------------------

  const promptInputRef = useRef<PromptInputHandle>(null);
  const inputHistoryRef = useRef<string[]>([]);

  const {
    containerRef,
    messagesEndRef,
    scrollBtnRef,
    handleScroll,
    scrollToBottom,
    resetUserScrolled,
  } = useAutoScroll(messages, fetchOlderMessages, hasOlderMessages, isLoadingOlder);

  const handleConversationClick = useCallback(
    async (threadId: string) => {
      cameFromAllChatsRef.current = showAllChats;
      setReplayingThreadId(threadId);
      setShowAllChats(false);
      if (responsive.isDrawerMode) closeContextPanel();
      onConversationLoad?.();
      await preloadDynamicComponents();
      try {
        await replayConversation(threadId);
      } finally {
        setReplayingThreadId(null);
        resetUserScrolled();
        requestAnimationFrame(() => {
          const el = containerRef.current;
          if (el) el.scrollTop = el.scrollHeight;
        });
      }
    },
    [showAllChats, replayConversation, onConversationLoad, resetUserScrolled, containerRef, responsive.isDrawerMode, closeContextPanel],
  );

  const handleSubmit = useCallback(
    (text: string, actionValue?: string) => {
      resetUserScrolled();
      inputHistoryRef.current.push(text);
      // Snapshot the document and clear local state. The document_text is
      // only sent on the first turn (conversation_id null). From turn 2
      // onward the document is pinned in the conversation server-side.
      const doc = documentText && documentFilename
        ? { documentText, documentFilename }
        : undefined;
      if (doc) clearAttachments();
      sendMessage(text, doc);
      onUserInteract?.(actionValue, text);
    },
    [sendMessage, onUserInteract, documentText, documentFilename, clearAttachments],
  );

  const handleRetry = useCallback(() => handleSubmit('retry'), [handleSubmit]);

  const setInputValue = useCallback((text: string) => {
    promptInputRef.current?.appendValue(text);
    promptInputRef.current?.focus();
  }, []);

  // ---- Derived ------------------------------------------------------------

  const hasMessages = messages.length > 0;

  // Document upload is only allowed on new conversations (no messages yet).
  const uploadDisabled = hasMessages || !!conversationId || attachLimitReached;

  const activeConversationTitle = useMemo(() => {
    if (!conversationId) return null;
    const match = historyConversations.find((c) => c.thread_id === conversationId);
    return match?.display_title ?? null;
  }, [conversationId, historyConversations]);

  // ---- Star conversation (server-side) ----------------------------------------
  const handleStarConversation = useCallback((threadId: string) => {
    const conv = historyConversations.find((c) => c.thread_id === threadId);
    if (!conv) return;
    patchMutation.mutate({ conversationId: threadId, is_favorite: !conv.is_favorite });
  }, [historyConversations, patchMutation]);

  // ---- Rename conversation --------------------------------------------------
  const [renameDialogOpen, setRenameDialogOpen] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [renameTargetThreadId, setRenameTargetThreadId] = useState<string | null>(null);

  const handleOpenRenameDialog = useCallback(() => {
    if (!conversationId) return;
    setRenameTargetThreadId(conversationId);
    setRenameValue(activeConversationTitle ?? '');
    setRenameDialogOpen(true);
  }, [conversationId, activeConversationTitle]);

  const handleOpenRenameDialogForThread = useCallback((threadId: string) => {
    setRenameTargetThreadId(threadId);
    const conv = historyConversations.find((c) => c.thread_id === threadId);
    setRenameValue(conv?.display_title ?? '');
    setRenameDialogOpen(true);
  }, [historyConversations]);

  const handleSaveRename = useCallback(() => {
    const trimmed = renameValue.trim();
    if (trimmed && renameTargetThreadId) {
      patchMutation.mutate({ conversationId: renameTargetThreadId, title: trimmed });
    }
    setRenameDialogOpen(false);
  }, [renameValue, renameTargetThreadId, patchMutation]);

  const handleInlineRename = useCallback((newTitle: string) => {
    if (!conversationId || !newTitle.trim()) return;
    patchMutation.mutate({ conversationId, title: newTitle.trim() });
  }, [conversationId, patchMutation]);

  // ---- Delete from toolbar menu -------------------------------------------
  const handleDeleteFromToolbar = useCallback(() => {
    if (!conversationId) return;
    requestDeleteConversation(conversationId, resetConversation);
  }, [conversationId, requestDeleteConversation, resetConversation]);

  const activeConfirmationId = useMemo(() => {
    if (!requiresConfirmation) return null;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && messages[i].requiresConfirmation) return messages[i].id;
    }
    return null;
  }, [requiresConfirmation, messages]);

  const activeDisambiguationId = useMemo(() => {
    if (!hasDisambiguation) return null;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant' && messages[i].disambiguation) return messages[i].id;
    }
    return null;
  }, [hasDisambiguation, messages]);

  const quotaColor = useMemo(() => {
    if (messagesRemaining === null) return theme.palette.text.secondary;
    if (messagesRemaining > 10) return theme.palette.success.main;
    if (messagesRemaining > 0) return theme.palette.warning.main;
    return theme.palette.error.main;
  }, [messagesRemaining, theme]);

  // ---- Plan-action bar labels (orchestrate mode) -------------------------
  const planActionLabel = useMemo(() => {
    if (isPlanPaused) {
      const remaining = todos.filter((t) => t.status === 'pending').length;
      return `Paused — ${remaining} step${remaining === 1 ? '' : 's'} remaining`;
    }
    const pendingCount = todos.filter((t) => t.status === 'pending').length;
    const cancelledCount = todos.filter((t) => t.status === 'cancelled').length;
    if (cancelledCount > 0 && pendingCount === 0) {
      return `${cancelledCount} remaining step${cancelledCount === 1 ? '' : 's'} — resume or drop`;
    }
    if (cancelledCount > 0) {
      const total = pendingCount + cancelledCount;
      return `${total} step${total === 1 ? '' : 's'} actionable (${cancelledCount} cancelled)`;
    }
    return `${pendingCount} step${pendingCount === 1 ? '' : 's'} ready — review and execute`;
  }, [todos, isPlanPaused]);

  const planConfirmButtonLabel = useMemo(() => {
    if (isPlanPaused) return 'Resume';
    const hasPending = todos.some((t) => t.status === 'pending');
    const hasCancelled = todos.some((t) => t.status === 'cancelled');
    if (hasCancelled && !hasPending) {
      return 'Resume';
    }
    return contextPanelConfirmLabel ?? 'Execute';
  }, [todos, isPlanPaused, contextPanelConfirmLabel]);

  // ========================================================================
  //  Render
  // ========================================================================

  const executionModeCtx = useMemo(() => ({
    executionMode,
    setExecutionMode,
  }), [executionMode, setExecutionMode]);

  return (
    <ExecutionModeProvider value={executionModeCtx}>
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        height,
        width: '100%',
        background,
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {/* Main content area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          containerType: 'inline-size',
          px: chat.padding,
        }}
      >
        {/* Toolbar — caller-supplied slot takes precedence over the default
            ChatToolbar. The workstream injects its own toolbar here so the
            drawer (rendered as a sibling below) spans the full parent height
            instead of starting below a full-width toolbar row. */}
        {!showAllChats && (
          toolbarSlot
            ? toolbarSlot
            : showToolbar && (
                <ChatToolbar
                  theme={theme}
                  messagesRemaining={messagesRemaining}
                  quotaColor={quotaColor}
                  hideQuota={hideQuota}
                  executionMode={
                    executionModeInToolbar && !hasMessages ? executionMode : undefined
                  }
                  activeExecutionMode={executionMode}
                  onExecutionModeChange={
                    executionModeInToolbar && !hasMessages ? setExecutionMode : undefined
                  }
                  executionModeLocked={isStreaming}
                  conversationTitle={activeConversationTitle}
                  onBack={conversationId ? handleChatBack : undefined}
                  onRenameConversation={handleInlineRename}
                  onOpenRenameDialog={handleOpenRenameDialog}
                  onDeleteConversation={handleDeleteFromToolbar}
                  onStarConversation={conversationId ? () => handleStarConversation(conversationId) : undefined}
                  isStarred={historyConversations.find((c) => c.thread_id === conversationId)?.is_favorite ?? false}
                  onClose={onClose}
                  onToggleContextPanel={showContextPanel ? toggleContextPanel : undefined}
                  isContextPanelOpen={panelOpen}
                  onReset={onReset && hasMessages ? () => onReset(resetConversation) : undefined}
                  resetTooltip={resetTooltip}
                />
              )
        )}

        {/* Content — All Chats view, landing, or chat */}
        {showAllChats ? (
          <AllChatsView
            theme={theme}
            conversations={historyConversations}
            activeThreadId={null}
            isLoading={historyQuery.isLoading}
            isOpeningThreadId={replayingThreadId}
            error={historyQuery.error instanceof Error ? historyQuery.error : null}
            onBack={handleCloseAllChats}
            onNewChat={handleNewChatFromAllChats}
            onDeleteConversation={requestDeleteConversation}
            onBulkDeleteConversations={deleteConversation}
            onRenameConversation={handleOpenRenameDialogForThread}
            onStarConversation={handleStarConversation}
            onConversationClick={handleConversationClick}
          />
        ) : !hasMessages && !isStreaming ? (
          showChatLanding ? (
            <ChatLanding
              onSubmit={handleSubmit}
              theme={theme}
              headline={landingHeadline}
              suggestions={landingSuggestions}
              executionMode={hideExecutionModeToggle ? undefined : executionMode}
              onExecutionModeChange={
                hideExecutionModeToggle ? undefined : setExecutionMode
              }
              executionModeLocked={isStreaming}
              attachments={attachments}
              pendingUploadCount={pendingUploadCount}
              onAttachFiles={addFiles}
              onRemoveAttachment={removeAttachment}
              attachLimitReached={uploadDisabled}
            />
          ) : (
            <>
              {/* No landing hero — show empty state with just the input */}
              <Box sx={{ flex: 1 }} />
              {beforeInput}
            </>
          )
        ) : (
          <>
            {/* Messages */}
            <Box
              ref={containerRef}
              onScroll={handleScroll}
              sx={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                pb: 2,
                '&::-webkit-scrollbar': { width: 6 },
                '&::-webkit-scrollbar-thumb': {
                  borderRadius: 3,
                  background: alpha(theme.palette.text.primary, 0.12),
                },
                '&::-webkit-scrollbar-track': { background: 'transparent' },
              }}
            >
              <Box sx={{ maxWidth: chat.messageMax, mx: 'auto' }}>
                {/* Older messages skeleton loader */}
                {isLoadingOlder && (
                  <Box sx={{ pb: 2 }}>
                    {/* Assistant bubble skeleton */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2.5 }}>
                      <Box sx={{ maxWidth: '65%', width: '100%' }}>
                        <Skeleton variant="rounded" height={14} width="90%" sx={{ borderRadius: 1, mb: 1 }} />
                        <Skeleton variant="rounded" height={14} width="70%" sx={{ borderRadius: 1, mb: 1 }} />
                        <Skeleton variant="rounded" height={14} width="40%" sx={{ borderRadius: 1 }} />
                      </Box>
                    </Box>
                    {/* User bubble skeleton */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2.5 }}>
                      <Skeleton
                        variant="rounded"
                        height={40}
                        width="45%"
                        sx={{ borderRadius: '16px 16px 4px 16px' }}
                      />
                    </Box>
                    {/* Assistant bubble skeleton */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2.5 }}>
                      <Box sx={{ maxWidth: '65%', width: '100%' }}>
                        <Skeleton variant="rounded" height={14} width="80%" sx={{ borderRadius: 1, mb: 1 }} />
                        <Skeleton variant="rounded" height={14} width="60%" sx={{ borderRadius: 1 }} />
                      </Box>
                    </Box>
                  </Box>
                )}
                {messages.map((msg) => {
                  if (msg.role === 'user' && msg.content.startsWith(disambigConfig.selectMessagePrefix)) {
                    return null;
                  }

                  if (msg.planAction) {
                    return (
                      <Box
                        key={msg.id}
                        sx={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          mb: 2.5,
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            fontStyle: 'italic',
                            color: theme.palette.text.secondary,
                            fontSize: 14,
                          }}
                        >
                          {msg.content}
                        </Typography>
                      </Box>
                    );
                  }

                  if (msg.role === 'user') {
                    return (
                      <UserBubble
                        key={msg.id}
                        content={msg.content}
                        theme={theme}
                        executionMode={executionMode}
                        attachments={msg.attachments}
                      />
                    );
                  }

                  const isInitialMsg = msg.id === initialMessageId.current;
                  const showActions = isInitialMsg && initialActions && initialActions.length > 0;

                  return (
                    <AssistantBubble
                      key={msg.id}
                      message={msg}
                      theme={theme}
                      onConfirm={confirmAction}
                      onDecline={declineAction}
                      onDisambiguationSelect={selectDisambiguation}
                      onFormSubmit={handleSubmit}
                      onSetInputValue={setInputValue}
                      onRetry={handleRetry}
                      isConfirmationActive={msg.id === activeConfirmationId}
                      isDisambiguationActive={msg.id === activeDisambiguationId}
                      executionMode={executionMode}
                      inlineExtra={
                        showActions ? (
                          <InitialActionsBar
                            actions={initialActions!}
                            disabled={initialActionsUsed}
                            executionMode={executionMode}
                            theme={theme}
                            onAction={handleInitialAction}
                          />
                        ) : undefined
                      }
                    />
                  );
                })}

                {/* Queued messages — inside the chat scroll layer and pinned to
                    the bottom edge (right above the input area). */}
                {queuedMessages.length > 0 && (
                  <Box
                    sx={{
                      mt: 0.5,
                    }}
                  >
                    {queuedMessages.map((text) => (
                      <Box
                        key={`queued-${text}`}
                        sx={queuedMessageOuterSx}
                      >
                        <Box
                          sx={{
                            maxWidth: { xs: '90%', sm: '80%', md: '70%' },
                            px: 2,
                            py: 1.25,
                            borderRadius: '16px 16px 4px 16px',
                            background: theme.palette.action.disabledBackground,
                            color: theme.palette.text.secondary,
                            fontSize: 14,
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                            border: `1px dashed ${theme.palette.divider}`,
                          }}
                        >
                          {text}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}

                <div ref={messagesEndRef} />
              </Box>
            </Box>

            {/* Before-input slot (e.g. workstream navigation buttons) */}
            {beforeInput}

            {/* Input area */}
            <Box sx={{ pb: 2, pt: 1, flexShrink: 0, position: 'relative' }}>
              {/* Floating "scroll to latest" button — appears when the user has
                  scrolled up away from the bottom of the messages list. */}
              <Box
                ref={scrollBtnRef}
                sx={scrollBtnWrapperSx}
              >
                <IconButton
                  onClick={scrollToBottom}
                  size="small"
                  aria-label="Scroll to latest message"
                  sx={{
                    width: 36,
                    height: 36,
                    p: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: '50%',
                    background: theme.palette.background.paper,
                    border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                    color: theme.palette.text.primary,
                    boxShadow: 'none',
                    transition: 'background 0.2s ease, border-color 0.2s ease',
                    '&:hover': {
                      background: alpha(theme.palette.background.paper, 0.9),
                      borderColor:
                        executionMode === 'copilot'
                          ? theme.palette.info.main
                          : theme.palette.primary.main,
                    },
                  }}
                >
                  <FontAwesomeIcon
                    icon={faArrowDown}
                    style={{ fontSize: 14, lineHeight: 1, display: 'block' }}
                  />
                </IconButton>
              </Box>
              {/* Rate limit banner */}
              {rateLimitRetryAfter > 0 && (
                <Box
                  sx={{
                    mb: 1,
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    background: alpha(theme.palette.error.main, 0.08),
                    border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="caption" sx={{ fontSize: 14, color: 'error.main', fontWeight: 600 }}>
                    Rate limit exceeded — retry in {rateLimitRetryAfter}s
                  </Typography>
                </Box>
              )}

              {/* Conversation busy banner */}
              {conversationBusy && (
                <Box
                  sx={{
                    mb: 1,
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    background: alpha(theme.palette.warning.main, 0.08),
                    border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                    textAlign: 'center',
                  }}
                >
                  <Typography variant="caption" sx={{ fontSize: 14, color: 'warning.main', fontWeight: 600 }}>
                    This conversation is active in another session
                  </Typography>
                </Box>
              )}

              {/* Paused plan bar — shown when Stop paused a running batch. */}
              {executionMode === 'orchestrate' && isPlanPaused && !isStreaming && (
                <Box
                  sx={{
                    ...planActionBarSx,
                    border: `1px solid ${alpha(theme.palette.warning.main, 0.4)}`,
                    background: alpha(theme.palette.warning.main, 0.06),
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: theme.palette.warning.dark,
                    }}
                  >
                    {planActionLabel}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="text"
                      disableElevation
                      onClick={cancelPlan}
                      startIcon={<FontAwesomeIcon icon={faTrashCan} style={{ fontSize: 14 }} />}
                      sx={{
                        fontSize: 14,
                        fontWeight: 600,
                        textTransform: 'none',
                        borderRadius: 1.5,
                        color: theme.palette.text.secondary,
                      }}
                    >
                      Drop
                    </Button>
                    <Button
                      variant="outlined"
                      disableElevation
                      onClick={resumePlan}
                      startIcon={<FontAwesomeIcon icon={faRotateRight} style={{ fontSize: 14 }} />}
                      sx={{
                        fontSize: 14,
                        fontWeight: 600,
                        textTransform: 'none',
                        borderRadius: 1.5,
                      }}
                    >
                      Resume
                    </Button>
                  </Box>
                </Box>
              )}

              {/* Plan-action bar — orchestrate mode only. Sits directly above
                  the prompt input, replacing the side-panel Execute/Cancel
                  pair. Shown when the backend has queued a plan (≥1 pending
                  todo, none in-progress). Mirrors the rule used by
                  `OrchestratorSidePanel`. */}
              {executionMode === 'orchestrate' && canConfirmPlan && !isPlanPaused && (
                <Box
                  sx={{
                    ...planActionBarSx,
                    '@media (max-width: 600px)': {
                      border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                      background: alpha(theme.palette.background.paper, 0.9),
                      backdropFilter: 'blur(8px)',
                      borderRadius: fluid.size(10, 12),
                    },
                    '@container (max-width: 600px)': {
                      border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                      background: alpha(theme.palette.background.paper, 0.9),
                      backdropFilter: 'blur(8px)',
                      borderRadius: fluid.size(10, 12),
                    },
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: fluid.font(12, 13),
                      fontWeight: 600,
                      color: theme.palette.text.secondary,
                      whiteSpace: 'nowrap',
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {planActionLabel}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.75, flexShrink: 0 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      disableElevation
                      disabled={isStreaming}
                      onClick={cancelPlan}
                      startIcon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />}
                      sx={{
                        fontSize: 13,
                        fontWeight: 600,
                        textTransform: 'none',
                        borderRadius: 1.5,
                        px: 1.5,
                        borderColor: theme.palette.divider,
                        color: theme.palette.text.secondary,
                        '&:hover': {
                          borderColor: theme.palette.error.main,
                          color: theme.palette.error.main,
                          background: alpha(theme.palette.error.main, 0.06),
                        },
                      }}
                    >
                      {contextPanelCancelLabel ?? 'Cancel'}
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      disableElevation
                      disabled={isStreaming}
                      onClick={confirmPlan}
                      startIcon={<FontAwesomeIcon icon={faPlay} style={{ fontSize: 12 }} />}
                      sx={{
                        fontSize: 13,
                        fontWeight: 600,
                        textTransform: 'none',
                        borderRadius: 1.5,
                        px: 1.5,
                        background: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText,
                        '&:hover': { background: theme.palette.primary.dark },
                      }}
                    >
                      {planConfirmButtonLabel}
                    </Button>
                  </Box>
                </Box>
              )}

              <PromptInput
                ref={promptInputRef}
                onSubmit={handleSubmit}
                onStop={stopStreaming}
                isStreaming={isStreaming}
                isCancelling={isCancelling}
                isPlanPaused={isPlanPaused}
                disabled={rateLimitRetryAfter > 0 || queuedMessages.length >= 3}
                theme={theme}
                executionMode={hideExecutionModeToggle ? undefined : executionMode}
                onExecutionModeChange={
                  hideExecutionModeToggle ? undefined : setExecutionMode
                }
                executionModeLocked={isStreaming}
                inputHistory={inputHistoryRef}
                attachments={hasMessages ? undefined : attachments}
                pendingUploadCount={hasMessages ? 0 : pendingUploadCount}
                onAttachFiles={hasMessages ? undefined : addFiles}
                onRemoveAttachment={hasMessages ? undefined : removeAttachment}
                attachLimitReached={uploadDisabled}
              />
            </Box>
          </>
        )}
      </Box>

      {/* Page-wide drag-drop overlay — same UX as AI-suites. Drop a file
          anywhere on the orchestrator surface to attach it to the chat. */}
      {!hasMessages && !conversationId && (
        <FileDropOverlay
          onFiles={addFiles}
          accept={ORCHESTRATOR_ACCEPT}
          title="Add a document"
          subtitle="Drop a PDF, Word, Excel, CSV, or text file to attach it to this chat"
          rejectMessage={uploadDisabled ? ATTACH_LIMIT_MESSAGE : undefined}
        />
      )}

      {/* Side panel — single render, CSS-driven responsive positioning.
          Below lg: fixed overlay from the right with backdrop.
          At lg+: inline flex sibling. */}
      {showContextPanel && (
        <>
          <Box
            onClick={closeContextPanel}
            sx={{
              display: panelOpen ? { xs: 'block', lg: 'none' } : 'none',
              position: 'fixed',
              inset: 0,
              zIndex: theme.zIndex.drawer - 1,
              bgcolor: 'rgba(0,0,0,0.4)',
            }}
          />
          <Box
            sx={{
              containerType: 'inline-size',
              position: { xs: 'fixed', lg: 'relative' },
              right: { xs: 0, lg: 'auto' },
              top: { xs: 0, lg: 'auto' },
              height: { xs: '100dvh', lg: '100%' },
              zIndex: { xs: theme.zIndex.drawer, lg: 0 },
              width: panelOpen ? { xs: 'min(85vw, calc(100vw - 48px))', sm: 320, lg: SIDE_PANEL_WIDTH } : 0,
              minWidth: panelOpen ? { xs: 260, sm: 0 } : 0,
              maxWidth: { xs: 'calc(100vw - 48px)', lg: SIDE_PANEL_WIDTH },
              flexShrink: 0,
              overflow: 'hidden',
              transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              borderLeft: panelOpen
                ? { xs: 'none', lg: `1px solid ${theme.palette.divider}` }
                : 'none',
              bgcolor: 'background.paper',
              boxShadow: panelOpen
                ? { xs: '-4px 0 24px rgba(0,0,0,0.15)', lg: 'none' }
                : 'none',
            }}
          >
            <OrchestratorSidePanel
              open
              theme={theme}
              todos={todos}
              title={contextPanelTitle}
              width="100%"
              extraContent={contextPanelExtra}
              extraContentTitle={contextPanelExtraTitle}
              hideTodoSection={hideContextPanelTodos}
              onClearFailed={hasFailed ? handleClearFailed : undefined}
              isClearingFailed={isClearingFailed}
              activeTab={messages.length === 0 || showAllChats ? 'chat' : activeTab}
              onTabChange={setActiveTab}
              hideChatTab={!showHistory}
              disableContextTab={messages.length === 0 || showAllChats}
              conversations={historyConversations}
              activeThreadId={showAllChats ? null : conversationId}
              isLoadingConversations={historyQuery.isLoading}
              isOpeningThreadId={replayingThreadId}
              conversationsError={historyQuery.error instanceof Error ? historyQuery.error : null}
              onNewChat={handleNewChatFromAllChats}
              onAllChats={handleOpenAllChats}
              isAllChatsActive={showAllChats}
              onDeleteConversation={requestDeleteConversation}
              onRenameConversation={handleOpenRenameDialogForThread}
              onStarConversation={handleStarConversation}
              onConversationClick={handleConversationClick}
            />
          </Box>
        </>
      )}

      {/* Rename conversation dialog */}
      <Dialog
        open={renameDialogOpen}
        onClose={() => setRenameDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        fullScreen={responsive.isBelowSm}
        PaperProps={{
          sx: {
            borderRadius: 3,
            overflow: 'hidden',
            boxShadow: `0 20px 60px ${alpha(theme.palette.common.black, 0.15)}`,
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 3,
            pt: 2.5,
            pb: 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: alpha(theme.palette.primary.main, 0.08),
                color: theme.palette.primary.main,
              }}
            >
              <FontAwesomeIcon icon={faPenToSquare} style={{ fontSize: 16 }} />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 16, fontWeight: 700, lineHeight: 1.3, color: 'text.primary' }}>
                Rename conversation
              </Typography>
              <Typography sx={{ fontSize: 13, color: 'text.disabled', lineHeight: 1.3 }}>
                Give this conversation a descriptive name
              </Typography>
            </Box>
          </Box>
          <IconButton
            size="small"
            onClick={() => setRenameDialogOpen(false)}
            sx={{ color: 'text.disabled', '&:hover': { color: 'text.primary' } }}
          >
            <FontAwesomeIcon icon={faXmark} style={{ fontSize: 16 }} />
          </IconButton>
        </Box>

        <DialogContent sx={{ px: 3, pt: 2.5, pb: 1 }}>
          <Typography
            component="label"
            htmlFor="rename-input"
            sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary', mb: 0.75, display: 'block' }}
          >
            Conversation name
          </Typography>
          <TextField
            id="rename-input"
            fullWidth
            autoFocus
            placeholder="Enter a name..."
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && renameValue.trim()) handleSaveRename();
            }}
            sx={{
              '& .MuiFilledInput-root': {
                fontSize: 14,
                '&.Mui-focused': {
                  borderWidth: 2,
                  borderColor: theme.palette.primary.main,
                },
              },
              '& .MuiInputBase-input': { py: 1.5 },
            }}
          />
          <Typography sx={{ fontSize: 12, color: 'text.disabled', mt: 0.75 }}>
            Press Enter to save
          </Typography>
        </DialogContent>

        <DialogActions
          sx={{
            px: 3,
            py: 2,
            borderTop: `1px solid ${theme.palette.divider}`,
            gap: 1,
          }}
        >
          <Button
            onClick={() => setRenameDialogOpen(false)}
            variant="outlined"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: 14,
              borderRadius: 1.5,
              px: 2.5,
              borderColor: theme.palette.divider,
              color: 'text.primary',
              '&:hover': {
                borderColor: theme.palette.text.disabled,
                background: alpha(theme.palette.common.black, 0.04),
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            disableElevation
            disabled={!renameValue.trim()}
            onClick={handleSaveRename}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: 14,
              borderRadius: 1.5,
              px: 3,
            }}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete conversation confirmation */}
      <CustomDialog
        isOpen={pendingDeleteId !== null}
        onClose={cancelPendingDelete}
        icon={faTrash as IconProp}
        iconBackgroundColor="error.main"
        title="Delete conversation"
        content="Are you sure you want to delete this conversation? This action cannot be undone."
        button1Text="Cancel"
        Button1={cancelPendingDelete}
        button2Text="Delete"
        Button2={confirmPendingDelete}
      />
    </Box>
    </ExecutionModeProvider>
  );
};

export default React.memo(OrchestratorChat);
