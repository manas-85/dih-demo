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

/** Payload used by `POST /chat` to open an SSE stream. */
export interface StreamChatParams {
  message: string;
  conversationId: string | null;
  accessToken: string;
  refreshToken: string | null;
  executionMode?: ExecutionMode;
  confirmPlan?: boolean;
  cancelPlan?: boolean;
  removeFailedSteps?: boolean;
}

// ---- Chat History types -----------------------------------------------------

export type ChatHistoryRole = 'user' | 'assistant' | 'assistant_confirmation';

/** Message contract returned from `GET /chat/history/{thread_id}`. */
export interface ChatHistoryMessage {
  id: string;
  role: ChatHistoryRole;
  content: string;
  turn_index: number;
  created_at: string;
}

export interface ChatHistorySessionSummary {
  thread_id: string;
  /** Nullable because new sessions may not have an auto-generated title yet. */
  title: string | null;
  turn_count: number;
  created_at: string;
  updated_at: string;
}

export interface ChatHistoryListResponse {
  sessions: ChatHistorySessionSummary[];
}

export interface ChatHistoryDetail extends ChatHistorySessionSummary {
  /** Indicates whether title was manually edited by a user. */
  title_manual: boolean;
  /** Full ordered message list for the thread. */
  messages: ChatHistoryMessage[];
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
  async streamChat(params: StreamChatParams, onEvent: (evt: OrchestratorSSEEvent) => void, signal: AbortSignal): Promise<void> {
    const { message, conversationId, accessToken, refreshToken, executionMode, confirmPlan, cancelPlan, removeFailedSteps } = params;

    debugger;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    };
    if (refreshToken) {
      headers['X-Refresh-Token'] = refreshToken;
    }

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
          execution_mode: executionMode ?? 'copilot',
          confirm_plan: confirmPlan ?? false,
          cancel_plan: cancelPlan ?? false,
          ...(removeFailedSteps ? { remove_failed_steps: true } : {}),
        }),
        signal: connectController.signal,
        openWhenHidden: true,

        async onopen(response) {
          // Clear the connection timeout once headers arrive.
          clearTimeout(timeoutId);
          signal.removeEventListener('abort', onCallerAbort);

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

  // ---- Chat history endpoints -------------------------------------------

  /** Shared auth headers for history endpoints that also accept refresh token forwarding. */
  private buildAuthHeaders(accessToken: string, refreshToken: string | null): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${accessToken}`,
    };
    if (refreshToken) headers['X-Refresh-Token'] = refreshToken;
    return headers;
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

  /** GET `/chat/history` — returns recent chat sessions for the authenticated user. */
  async listChats(accessToken: string, refreshToken: string | null, limit = 50): Promise<ChatHistoryListResponse> {
    const res = await fetch(`${this.getBaseUrl()}/chat/history?limit=${limit}`, {
      method: 'GET',
      headers: this.buildAuthHeaders(accessToken, refreshToken),
    });
    if (!res.ok) throw await this.parseError(res);
    return (await res.json()) as ChatHistoryListResponse;
  }

  /** GET `/chat/history/{thread_id}` — returns thread metadata with full message history. */
  async getChat(threadId: string, accessToken: string, refreshToken: string | null): Promise<ChatHistoryDetail> {
    const res = await fetch(`${this.getBaseUrl()}/chat/history/${encodeURIComponent(threadId)}`, {
      method: 'GET',
      headers: this.buildAuthHeaders(accessToken, refreshToken),
    });
    if (!res.ok) throw await this.parseError(res);
    return (await res.json()) as ChatHistoryDetail;
  }

  /** PATCH `/chat/history/{thread_id}` — updates the session title for sidebar/history display. */
  async renameChat(threadId: string, title: string, accessToken: string, refreshToken: string | null): Promise<ChatHistorySessionSummary> {
    const res = await fetch(`${this.getBaseUrl()}/chat/history/${encodeURIComponent(threadId)}`, {
      method: 'PATCH',
      headers: {
        ...this.buildAuthHeaders(accessToken, refreshToken),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) throw await this.parseError(res);
    return (await res.json()) as ChatHistorySessionSummary;
  }

  /** DELETE `/chat/history/{thread_id}` — removes a chat session from persisted history. */
  async deleteChat(threadId: string, accessToken: string, refreshToken: string | null): Promise<void> {
    const res = await fetch(`${this.getBaseUrl()}/chat/history/${encodeURIComponent(threadId)}`, {
      method: 'DELETE',
      headers: this.buildAuthHeaders(accessToken, refreshToken),
    });
    if (!res.ok && res.status !== 204) throw await this.parseError(res);
  }

  /**
   * POST /chat/{conversation_id}/cancel — fire-and-forget cancel of a running
   * orchestrate batch. Returns 204. The in-flight step completes; remaining
   * queued steps are marked `cancelled`.
   */
  async cancelBatch(conversationId: string, accessToken: string, refreshToken: string | null): Promise<void> {
    const res = await fetch(`${this.getBaseUrl()}/chat/${encodeURIComponent(conversationId)}/cancel`, {
      method: 'POST',
      headers: this.buildAuthHeaders(accessToken, refreshToken),
    });
    if (!res.ok && res.status !== 204) throw await this.parseError(res);
  }
}

export const orchestratorApi = new OrchestratorApi();
