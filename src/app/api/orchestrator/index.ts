/**
 * Orchestrator API Service
 * Handles SSE streaming for the AI orchestrator chat endpoint.
 * Uses @microsoft/fetch-event-source for robust SSE parsing.
 */

import { fetchEventSource } from '@microsoft/fetch-event-source';

export interface OrchestratorSSEEvent {
  /** SSE event name emitted by the orchestrator backend. */
  event: string;
  /** Parsed JSON payload for the event frame. */
  data: unknown;
}

export type ExecutionMode = 'copilot' | 'orchestrate';

/** Response from `POST /chat/uploads` — preview of a parsed document. */
export interface DocumentParsePreview {
  filename: string;
  summary: string;
  document_text: string;
  byte_count: number;
  page_count: number;
  row_count: number;
  truncated: boolean;
}

/** Payload used by `POST /chat` to open an SSE stream. */
export interface StreamChatParams {
  message: string;
  conversationId: string | null;
  accessToken: string;
  executionMode?: ExecutionMode;
  confirmPlan?: boolean;
  cancelPlan?: boolean;
  resumePlan?: boolean;
  removeFailedSteps?: boolean;
  /** UUID-fenced document text from POST /chat/uploads — only on the first turn. */
  documentText?: string;
  /** Original filename for the document chip — only on the first turn. */
  documentFilename?: string;
}

// ---- Conversation History types ---------------------------------------------

export type ConversationStatus = 'active' | 'awaiting_confirmation' | 'completed' | 'error';

export interface ConversationSummary {
  thread_id: string;
  display_title: string;
  execution_mode: 'copilot' | 'orchestrate';
  message_count: number;
  last_status: ConversationStatus;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
  last_message_at: string;
}

export interface PatchConversationBody {
  title?: string;
  is_favorite?: boolean;
}

export interface ConversationListResponse {
  conversations: ConversationSummary[];
}

/** A single entry in the older-messages JSON page response. */
export interface HistoryMessageEntry {
  type: 'attachment' | 'user_message' | 'assistant_message' | 'assistant_thinking' | 'tool_call' | 'tool_result' | 'component';
  content?: string;
  truncated?: boolean;
  source?: string | null;
  message_id?: string | null;
  name?: string;
  args?: Record<string, unknown>;
  call_id?: string;
  block_id?: string;
  props?: Record<string, unknown>;
  /** Server-derived doc category (attachment entries only). */
  doc_type?: string;
  /** Original filename (attachment entries or user_message with document). */
  filename?: string;
  /** Original filename of a grounded document (user_message entries only). */
  document_filename?: string | null;
}

export interface OlderMessagesResponse {
  messages: HistoryMessageEntry[];
  has_more: boolean;
  next_before: number | null;
}

/** RFC 7807 error shape returned by the backend for non-SSE HTTP errors. */
interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  /** Non-RFC 7807 — the backend sometimes returns a plain `message` field instead. */
  message?: string;
}

/** HTTP error with status code preserved for upstream handling. */
export class OrchestratorHttpError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = 'OrchestratorHttpError';
  }
}

// ---------------------------------------------------------------------------
// API class
// ---------------------------------------------------------------------------

/** Timeout for the initial HTTP connection — mirrors the API_TIMEOUT env var used by the axios client. */
const CONNECTION_TIMEOUT_MS = parseInt(process.env.API_TIMEOUT ?? '30000', 10);

class OrchestratorApi {
  /** Resolves orchestrator origin with a sandbox fallback for local development. */
  getBaseUrl(): string {
    return process.env.NEXT_PUBLIC_ORCHESTRATOR_URL ?? 'https://sandbox-orchestrator.augmentgroup.ai';
  }

  /**
   * POST /chat — streams SSE events back.
   * Fires onEvent for each parsed SSE frame.
   *
   * A 30s timeout applies to the initial connection (getting response headers).
   * The stream reading itself is not time-limited — complex tool chains can
   * legitimately take longer than 30s once streaming begins.
   *
   * Rejects if a non-SSE HTTP error occurs before streaming starts.
   */
  async streamChat(
    params: StreamChatParams,
    onEvent: (evt: OrchestratorSSEEvent) => void,
    signal: AbortSignal,
  ): Promise<void> {
    const {
      message,
      conversationId,
      accessToken,
      executionMode,
      confirmPlan,
      cancelPlan,
      resumePlan,
      removeFailedSteps,
      documentText,
      documentFilename,
    } = params;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    };

    // Build a combined abort controller: fires on user cancel OR 30s connection timeout.
    const connectController = new AbortController();

    const timeoutId = setTimeout(() => connectController.abort(new DOMException('Connection timed out after 30s', 'TimeoutError')), CONNECTION_TIMEOUT_MS);

    const onCallerAbort = () => connectController.abort(signal.reason);
    if (signal.aborted) {
      connectController.abort(signal.reason);
    } else {
      signal.addEventListener('abort', onCallerAbort, { once: true });
    }

    try {
      await fetchEventSource(`${this.getBaseUrl()}/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          conversation_id: conversationId,
          message,
          execution_mode: executionMode ?? 'orchestrate',
          confirm_plan: confirmPlan ?? false,
          cancel_plan: cancelPlan ?? false,
          ...(resumePlan ? { resume_plan: true } : {}),
          ...(removeFailedSteps ? { remove_failed_steps: true } : {}),
          ...(documentText ? { document_text: documentText } : {}),
          ...(documentFilename ? { document_filename: documentFilename } : {}),
        }),
        signal: connectController.signal,
        openWhenHidden: true,

        async onopen(response) {
          // Clear the connection timeout once headers arrive.
          // Keep the abort listener so user cancellation still propagates during streaming.
          clearTimeout(timeoutId);

          if (response.ok) return;

          // Non-2xx: parse RFC 7807 error body and throw.
          let problem: ProblemDetail = {};
          try {
            problem = (await response.json()) as ProblemDetail;
          } catch {
            // ignore parse failure
          }

          const fallback = problem.detail ?? problem.title ?? problem.message;
          switch (response.status) {
            case 401:
              throw new OrchestratorHttpError(fallback ?? 'Authentication failed — please sign in again', 401);
            case 409:
              throw new OrchestratorHttpError(fallback ?? 'Conversation conflict — this conversation is active elsewhere', 409);
            case 429:
              throw new OrchestratorHttpError(fallback ?? 'Access restricted. Please contact your administrator to request access.', 429);
            case 503:
              throw new OrchestratorHttpError(fallback ?? 'The AI service is temporarily unavailable — please try again shortly', 503);
            default:
              throw new OrchestratorHttpError(fallback ?? `HTTP ${response.status}`, response.status);
          }
        },

        onmessage(ev) {
          if (!ev.event || !ev.data) return;
          try {
            onEvent({ event: ev.event, data: JSON.parse(ev.data) });
          } catch {
            console.warn('[orchestrator] Failed to parse SSE event data:', ev.data);
          }
        },

        onerror(err) {
          // Re-throw to stop the stream — fetchEventSource retries by default otherwise.
          throw err;
        },
      });
    } catch (err) {
      // Surface a clear message when the 30s timeout fires.
      if (connectController.signal.aborted && !signal.aborted) {
        throw new Error('Connection timed out after 30s');
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      signal.removeEventListener('abort', onCallerAbort);
    }
  }

  /**
   * POST /chat/uploads — parse a document and return a preview with the
   * UUID-fenced `document_text` the FE holds in memory until the first chat
   * turn.
   *
   * Retries automatically on 503 with `Retry-After` (transient backpressure).
   */
  async uploadDocument(
    file: File,
    accessToken: string,
    signal?: AbortSignal,
  ): Promise<DocumentParsePreview> {
    const body = new FormData();
    body.append('file', file, file.name);

    const doFetch = () =>
      fetch(`${this.getBaseUrl()}/chat/uploads`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        body,
        signal,
      });

    let res = await doFetch();

    if (res.status === 503) {
      const retryAfter = res.headers.get('Retry-After');
      if (retryAfter) {
        const delaySec = parseInt(retryAfter, 10);
        if (Number.isFinite(delaySec) && delaySec > 0) {
          await new Promise<void>((resolve, reject) => {
            const timeoutId = setTimeout(resolve, delaySec * 1000);
            signal?.addEventListener('abort', () => {
              clearTimeout(timeoutId);
              reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
            }, { once: true });
          });
          res = await doFetch();
        }
      }
    }

    if (!res.ok) throw await this.parseError(res);
    return (await res.json()) as DocumentParsePreview;
  }

  // ---- Chat history endpoints -------------------------------------------
  // ---- Conversation history endpoints ------------------------------------

  private buildAuthHeaders(accessToken: string): Record<string, string> {
    return {
      Authorization: `Bearer ${accessToken}`,
    };
  }

  private async parseError(response: Response): Promise<OrchestratorHttpError> {
    let detail: string | undefined;
    try {
      const body = (await response.json()) as ProblemDetail;
      detail = body.detail ?? body.title ?? body.message;
    } catch {
      // ignore parse failure
    }
    return new OrchestratorHttpError(detail ?? `HTTP ${response.status}`, response.status);
  }

  async listConversations(
    accessToken: string,
    limit = 20,
    offset = 0,
  ): Promise<ConversationListResponse> {
    const res = await fetch(
      `${this.getBaseUrl()}/conversations?limit=${limit}&offset=${offset}`,
      { method: 'GET', headers: this.buildAuthHeaders(accessToken) },
    );
    if (!res.ok) throw await this.parseError(res);
    return (await res.json()) as ConversationListResponse;
  }

  async replayConversation(
    conversationId: string,
    accessToken: string,
    onEvent: (evt: OrchestratorSSEEvent) => void,
    signal: AbortSignal,
    limit = 20,
  ): Promise<void> {
    const connectController = new AbortController();
    const timeoutId = setTimeout(
      () => connectController.abort(new DOMException('Connection timed out after 30s', 'TimeoutError')),
      CONNECTION_TIMEOUT_MS,
    );
    const onCallerAbort = () => connectController.abort(signal.reason);
    if (signal.aborted) {
      connectController.abort(signal.reason);
    } else {
      signal.addEventListener('abort', onCallerAbort, { once: true });
    }

    try {
      await fetchEventSource(
        `${this.getBaseUrl()}/conversations/${encodeURIComponent(conversationId)}/history?limit=${limit}`,
        {
          method: 'GET',
          headers: this.buildAuthHeaders(accessToken),
          signal: connectController.signal,
          openWhenHidden: true,

          async onopen(response) {
            clearTimeout(timeoutId);
            if (response.ok) return;
            let problem: ProblemDetail = {};
            try { problem = (await response.json()) as ProblemDetail; } catch { /* ignore */ }
            const fallback = problem.detail ?? problem.title ?? problem.message;
            throw new OrchestratorHttpError(fallback ?? `HTTP ${response.status}`, response.status);
          },

          onmessage(ev) {
            if (!ev.event || !ev.data) return;
            try {
              onEvent({ event: ev.event, data: JSON.parse(ev.data) });
            } catch {
              console.warn('[orchestrator] Failed to parse replay SSE event data:', ev.data);
            }
          },

          onerror(err) {
            throw err;
          },
        },
      );
    } catch (err) {
      if (connectController.signal.aborted && !signal.aborted) {
        throw new Error('Connection timed out after 30s');
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      signal.removeEventListener('abort', onCallerAbort);
    }
  }

  async deleteConversation(
    conversationId: string,
    accessToken: string,
  ): Promise<void> {
    const res = await fetch(
      `${this.getBaseUrl()}/conversations/${encodeURIComponent(conversationId)}`,
      { method: 'DELETE', headers: this.buildAuthHeaders(accessToken) },
    );
    if (res.status === 409) {
      throw new OrchestratorHttpError('Conversation is active — try again in a moment', 409);
    }
    if (!res.ok && res.status !== 204) throw await this.parseError(res);
  }

  async patchConversation(
    conversationId: string,
    accessToken: string,
    body: PatchConversationBody,
  ): Promise<void> {
    const res = await fetch(
      `${this.getBaseUrl()}/conversations/${encodeURIComponent(conversationId)}`,
      {
        method: 'PATCH',
        headers: {
          ...this.buildAuthHeaders(accessToken),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
    );
    if (!res.ok && res.status !== 204) throw await this.parseError(res);
  }

  async fetchOlderMessages(
    conversationId: string,
    accessToken: string,
    before: number,
    limit = 20,
  ): Promise<OlderMessagesResponse> {
    const res = await fetch(
      `${this.getBaseUrl()}/conversations/${encodeURIComponent(conversationId)}/messages?before=${before}&limit=${limit}`,
      { method: 'GET', headers: this.buildAuthHeaders(accessToken) },
    );
    if (!res.ok) throw await this.parseError(res);
    return (await res.json()) as OlderMessagesResponse;
  }

  /**
   * POST /chat/{conversation_id}/cancel — fire-and-forget cancel of a running
   * turn. Sends `run_id` so the backend cancels only the matching run.
   * Returns 204. The in-flight step completes; remaining queued steps are
   * marked `cancelled`.
   */
  async cancelBatch(
    conversationId: string,
    accessToken: string,
    runId?: string | null,
  ): Promise<void> {
    const res = await fetch(
      `${this.getBaseUrl()}/chat/${encodeURIComponent(conversationId)}/cancel`,
      {
        method: 'POST',
        headers: {
          ...this.buildAuthHeaders(accessToken),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(runId ? { run_id: runId } : {}),
      },
    );
    if (!res.ok && res.status !== 204) throw await this.parseError(res);
  }
}

export const orchestratorApi = new OrchestratorApi();
