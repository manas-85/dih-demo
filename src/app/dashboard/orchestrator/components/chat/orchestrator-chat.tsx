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
  useMediaQuery,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown, faPenToSquare, faPlay, faXmark } from '@fortawesome/pro-regular-svg-icons';
import { useOrchestratorChat } from '../../hooks/use-orchestrator-chat';
import { useOrchestratorUploads, ATTACH_LIMIT_MESSAGE } from '../../hooks/use-orchestrator-uploads';
import FileDropOverlay from '@/components/file-drop-overlay';
import { ORCHESTRATOR_ACCEPT } from './prompt-input';
import {
  useConversationList,
  useDeleteConversation,
  useInvalidateConversations,
  usePatchConversation,
} from '../../hooks/use-chat-history';
import type { ChatMessage, ExecutionMode, TodoItem } from '../../types/orchestrator';
import PromptInput, { type PromptInputHandle } from './prompt-input';
import LandingHero, { type Suggestion as LandingSuggestion } from './landing-hero';
import UserBubble from './user-bubble';
import AssistantBubble from './assistant-bubble';
import ChatToolbar from './chat-toolbar';
import OrchestratorContextPanel, { type PanelTab } from '../panels/orchestrator-context-panel';
import AllChatsView from '../panels/all-chats-view';

/** Module: OrchestratorChat — main chat interface for the orchestrator, supporting SSE streaming, conversation history, plan confirmation, and an extensible context panel. */

export const SIDE_PANEL_WIDTH = 340;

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
  /** Show the LandingHero when no messages exist. Default: true. */
  showLandingHero?: boolean;
  /** Override the default morphing "Orchestrate {workflows}" headline shown by the LandingHero. */
  landingHeadline?: React.ReactNode;
  /** Override the default suggestion chips shown by the LandingHero. */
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
   *  running plan into its own UI (e.g. a wizard step tracker). */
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
  showLandingHero = true,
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
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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

  // ---- Document attachment uploads -----------------------------------------
  // Parsed contents are inlined into the next chat turn; after that the
  // LangGraph checkpoint retains them, so we clear local state on send.
  const uploads = useOrchestratorUploads();

  // ---- Expose sendMessage to parent via ref ---------------------------------
  useImperativeHandle(chatRef, () => ({ sendMessage }), [sendMessage]);

  // ---- Notify parent of quota changes --------------------------------------
  useEffect(() => {
    onMessagesRemainingChange?.(messagesRemaining);
  }, [messagesRemaining, onMessagesRemainingChange]);

  // ---- Mirror todos to parent (for wizard step tracker, etc.) -------------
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
  useEffect(() => {
    if (!isStreaming) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Don't fight IME composition (e.g. Korean/Japanese input).
      if (e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      stopStreaming();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isStreaming, stopStreaming]);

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
  const panelOpen = isPanelControlled ? contextPanelOpen! : uncontrolledPanelOpen;

  const [activeTab, setActiveTab] = useState<PanelTab>('context');
  const [showAllChats, setShowAllChats] = useState(false);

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
    const t = setTimeout(() => invalidateHistory(), 800);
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

  const handleConversationClick = useCallback(
    (threadId: string) => {
      setReplayingThreadId(threadId);
      setShowAllChats(false);
      onConversationLoad?.();
      replayConversation(threadId).finally(() => setReplayingThreadId(null));
    },
    [replayConversation, onConversationLoad],
  );

  const handleOpenAllChats = useCallback(() => setShowAllChats(true), []);

  const handleNewChatFromAllChats = useCallback(() => {
    setShowAllChats(false);
    resetConversation();
  }, [resetConversation]);

  // ---- Auto-scroll --------------------------------------------------------

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const promptInputRef = useRef<PromptInputHandle>(null);
  const inputHistoryRef = useRef<string[]>([]);
  const userScrolledRef = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollBtnRef = useRef<HTMLDivElement>(null);
  const scrollRafRef = useRef<number | null>(null);
  const prevScrolledUpRef = useRef(false);
  /** Tracks the previous message count so we can preserve scroll position after prepending older messages. */
  const prevMessageCountRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const prevCount = prevMessageCountRef.current;
    const currentCount = messages.length;
    prevMessageCountRef.current = currentCount;

    if (currentCount > prevCount && prevCount > 0 && el.scrollTop < 50) {
      // Older messages were prepended — preserve scroll position.
      const prevHeight = el.scrollHeight;
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight - prevHeight;
      });
    } else if (!userScrolledRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  const fetchOlderRef = useRef(fetchOlderMessages);
  fetchOlderRef.current = fetchOlderMessages;
  const hasOlderRef = useRef(hasOlderMessages);
  hasOlderRef.current = hasOlderMessages;
  const isLoadingOlderRef = useRef(isLoadingOlder);
  isLoadingOlderRef.current = isLoadingOlder;

  const handleScroll = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const el = containerRef.current;
      if (!el) return;

      // Load older messages when scrolled near the top
      if (el.scrollTop < 100 && hasOlderRef.current && !isLoadingOlderRef.current) {
        fetchOlderRef.current();
      }

      const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
      const scrolledUp = gap > 100;
      userScrolledRef.current = scrolledUp;
      if (scrolledUp !== prevScrolledUpRef.current) {
        prevScrolledUpRef.current = scrolledUp;
        const btn = scrollBtnRef.current;
        if (btn) {
          btn.style.opacity = scrolledUp ? '1' : '0';
          btn.style.pointerEvents = scrolledUp ? 'auto' : 'none';
          btn.style.transform = scrolledUp
            ? 'translate(-50%, -8px)'
            : 'translate(-50%, 4px)';
        }
      }
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      if (userScrolledRef.current) {
        scrollTimeoutRef.current = setTimeout(() => {
          userScrolledRef.current = false;
        }, 10_000);
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    userScrolledRef.current = false;
    prevScrolledUpRef.current = false;
    const btn = scrollBtnRef.current;
    if (btn) {
      btn.style.opacity = '0';
      btn.style.pointerEvents = 'none';
      btn.style.transform = 'translate(-50%, 4px)';
    }
  }, []);

  const handleSubmit = useCallback(
    (text: string, actionValue?: string) => {
      userScrolledRef.current = false;
      inputHistoryRef.current.push(text);
      // Snapshot parsed attachments and clear local state. The orchestrator
      // backend will hydrate them into the HumanMessage; from turn 2 onward
      // the rendered text is in the LangGraph checkpoint.
      const parsed = uploads.parsedAttachments;
      if (parsed.length > 0) uploads.clear();
      sendMessage(text, parsed.length > 0 ? parsed : undefined);
      onUserInteract?.(actionValue, text);
    },
    [sendMessage, onUserInteract, uploads],
  );

  const handleRetry = useCallback(() => handleSubmit('retry'), [handleSubmit]);

  const setInputValue = useCallback((text: string) => {
    promptInputRef.current?.appendValue(text);
    promptInputRef.current?.focus();
  }, []);

  // ---- Derived ------------------------------------------------------------

  const hasMessages = messages.length > 0;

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
    deleteConversation(conversationId);
    resetConversation();
  }, [conversationId, deleteConversation, resetConversation]);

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

  const quotaColor =
    messagesRemaining === null
      ? theme.palette.text.secondary
      : messagesRemaining > 10
        ? theme.palette.success.main
        : messagesRemaining > 0
          ? theme.palette.warning.main
          : theme.palette.error.main;

  // ========================================================================
  //  Render
  // ========================================================================

  return (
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
          px: isMobile ? 1.5 : 3,
        }}
      >
        {/* Toolbar — caller-supplied slot takes precedence over the default
            ChatToolbar. The wizard injects its own toolbar here so the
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
            error={historyQuery.error as Error | null}
            onNewChat={handleNewChatFromAllChats}
            onDeleteConversation={deleteConversation}
            onRenameConversation={handleOpenRenameDialogForThread}
            onStarConversation={handleStarConversation}
            onConversationClick={handleConversationClick}
          />
        ) : !hasMessages && !isStreaming ? (
          showLandingHero ? (
            <LandingHero
              onSubmit={handleSubmit}
              theme={theme}
              isMobile={isMobile}
              headline={landingHeadline}
              suggestions={landingSuggestions}
              executionMode={hideExecutionModeToggle ? undefined : executionMode}
              onExecutionModeChange={
                hideExecutionModeToggle ? undefined : setExecutionMode
              }
              executionModeLocked={isStreaming}
              attachments={uploads.attachments}
              pendingUploadCount={uploads.pendingCount}
              onAttachFiles={uploads.addFiles}
              onRemoveAttachment={uploads.removeAttachment}
              attachLimitReached={uploads.atLimit}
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
              <Box sx={{ maxWidth: '80%', mx: 'auto' }}>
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
                  if (msg.role === 'user' && msg.content.startsWith('[LOCATION_SELECT]')) {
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
                    {queuedMessages.map((text, i) => (
                      <Box
                        key={`queued-${i}`}
                        sx={{
                          display: 'flex',
                          justifyContent: 'flex-end',
                          mb: 1,
                          opacity: 0.45,
                          filter: 'grayscale(0.6)',
                          transition: 'opacity 0.3s ease',
                        }}
                      >
                        <Box
                          sx={{
                            maxWidth: '70%',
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

            {/* Before-input slot (e.g. wizard navigation buttons) */}
            {beforeInput}

            {/* Input area */}
            <Box sx={{ pb: 2, pt: 1, flexShrink: 0, position: 'relative' }}>
              {/* Floating "scroll to latest" button — appears when the user has
                  scrolled up away from the bottom of the messages list. */}
              <Box
                ref={scrollBtnRef}
                sx={{
                  position: 'absolute',
                  bottom: '100%',
                  left: '50%',
                  transform: 'translate(-50%, 4px)',
                  opacity: 0,
                  pointerEvents: 'none',
                  transition: 'opacity 0.2s ease, transform 0.2s ease',
                  zIndex: 2,
                }}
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

              {/* Plan-action bar — orchestrate mode only. Sits directly above
                  the prompt input, replacing the side-panel Execute/Cancel
                  pair. Shown when the backend has queued a plan (≥1 pending
                  todo, none in-progress). Mirrors the rule used by
                  `OrchestratorContextPanel`. */}
              {executionMode === 'orchestrate' && canConfirmPlan && (
                <Box
                  sx={{
                    mb: 1,
                    px: 1.5,
                    py: 1,
                    maxWidth: '85%',
                    mx: 'auto',
                    borderRadius: 2,
                    border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: theme.palette.text.secondary,
                    }}
                  >
                    {(() => {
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
                    })()}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="text"
                      disableElevation
                      disabled={isStreaming}
                      onClick={cancelPlan}
                      startIcon={<FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />}
                      sx={{
                        fontSize: 14,
                        fontWeight: 600,
                        textTransform: 'none',
                        borderRadius: 1.5,
                        color: theme.palette.text.secondary,
                      }}
                    >
                      {contextPanelCancelLabel ?? 'Cancel'}
                    </Button>
                    <Button
                      variant="outlined"
                      disableElevation
                      disabled={isStreaming}
                      onClick={confirmPlan}
                      startIcon={<FontAwesomeIcon icon={faPlay} style={{ fontSize: 14 }} />}
                      sx={{
                        fontSize: 14,
                        fontWeight: 600,
                        textTransform: 'none',
                        borderRadius: 1.5,
                      }}
                    >
                      {(() => {
                        // Label flips to "Resume" when the only actionable
                        // items are previously-cancelled ones — i.e. the user
                        // pressed Stop and is now choosing to pick up where
                        // they left off, not start a fresh plan. We always
                        // override the customizable confirm label in this
                        // case so the button copy matches the user's intent
                        // (the parent layout hardcodes "Execute" for normal
                        // confirmations, so a `??` fallback would never fire).
                        const hasPending = todos.some((t) => t.status === 'pending');
                        const hasCancelled = todos.some((t) => t.status === 'cancelled');
                        if (hasCancelled && !hasPending) {
                          return 'Resume';
                        }
                        return contextPanelConfirmLabel ?? 'Execute';
                      })()}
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
                disabled={rateLimitRetryAfter > 0 || queuedMessages.length >= 3}
                theme={theme}
                executionMode={hideExecutionModeToggle ? undefined : executionMode}
                onExecutionModeChange={
                  hideExecutionModeToggle ? undefined : setExecutionMode
                }
                executionModeLocked={isStreaming}
                inputHistory={inputHistoryRef}
                attachments={uploads.attachments}
                pendingUploadCount={uploads.pendingCount}
                onAttachFiles={uploads.addFiles}
                onRemoveAttachment={uploads.removeAttachment}
                attachLimitReached={uploads.atLimit}
              />
            </Box>
          </>
        )}
      </Box>

      {/* Page-wide drag-drop overlay — same UX as AI-suites. Drop a file
          anywhere on the orchestrator surface to attach it to the chat. */}
      <FileDropOverlay
        onFiles={uploads.addFiles}
        accept={ORCHESTRATOR_ACCEPT}
        title="Add a document"
        subtitle="Drop an .xlsx, .docx, or .csv file to attach it to this chat"
        rejectMessage={uploads.atLimit ? ATTACH_LIMIT_MESSAGE : undefined}
      />

      {/* Orchestrator context panel — generic container. Toggled by the
          toolbar's sidebar button (or externally via contextPanelOpen prop).
          Callers inject their domain UI via `contextPanelExtra`. */}
      {/* Unified side panel — Chat (history) and Context (plan) tabs */}
      {showContextPanel && (
        <OrchestratorContextPanel
          open={panelOpen}
          theme={theme}
          todos={todos}
          title={contextPanelTitle}
          width={SIDE_PANEL_WIDTH}
          extraContent={contextPanelExtra}
          extraContentTitle={contextPanelExtraTitle}
          hideTodoSection={hideContextPanelTodos}
          onClearFailed={hasFailed ? handleClearFailed : undefined}
          isClearingFailed={isClearingFailed}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          hideChatTab={!showHistory}
          disableContextTab={messages.length === 0}
          conversations={historyConversations}
          activeThreadId={showAllChats ? null : conversationId}
          isLoadingConversations={historyQuery.isLoading}
          isOpeningThreadId={replayingThreadId}
          conversationsError={historyQuery.error as Error | null}
          onNewChat={handleNewChatFromAllChats}
          onAllChats={handleOpenAllChats}
          isAllChatsActive={showAllChats}
          onDeleteConversation={deleteConversation}
          onRenameConversation={handleOpenRenameDialogForThread}
          onStarConversation={handleStarConversation}
          onConversationClick={handleConversationClick}
        />
      )}

      {/* Rename conversation dialog */}
      <Dialog
        open={renameDialogOpen}
        onClose={() => setRenameDialogOpen(false)}
        maxWidth="xs"
        fullWidth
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
    </Box>
  );
};

export default React.memo(OrchestratorChat);
