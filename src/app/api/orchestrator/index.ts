/**
 * Orchestrator API Service
 * Handles SSE streaming for the AI orchestrator chat endpoint.
 * Uses native fetch() — axios does not support ReadableStream.
 */

export interface OrchestratorSSEEvent {
  event: string;
  data: unknown;
}

export interface StreamChatParams {
  message: string;
  conversationId: string | null;
  accessToken: string;
  refreshToken: string | null;
}

/** RFC 7807 error shape returned by the backend for non-SSE HTTP errors. */
interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
}

// ---------------------------------------------------------------------------
// SSE frame parser
// ---------------------------------------------------------------------------

function parseSSEFrame(frame: string): OrchestratorSSEEvent | null {
  let eventName = '';
  let dataStr = '';

  for (const line of frame.split('\n')) {
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataStr = line.slice(5).trim();
    }
  }

  if (!eventName || !dataStr) return null;

  try {
    return { event: eventName, data: JSON.parse(dataStr) };
  } catch {
    console.warn('[orchestrator] Failed to parse SSE frame data:', dataStr);
    return null;
  }
}

async function parseSSEStream(
  response: Response,
  onEvent: (evt: OrchestratorSSEEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Response body is not readable');

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      if (signal.aborted) break;

      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE frames are separated by a blank line (\n\n)
      const frames = buffer.split('\n\n');
      // Keep any incomplete frame in the buffer
      buffer = frames.pop() ?? '';

      for (const frame of frames) {
        const trimmed = frame.trim();
        if (!trimmed) continue;
        const evt = parseSSEFrame(trimmed);
        if (evt) onEvent(evt);
      }
    }
  } finally {
    reader.releaseLock();
  }
}

// ---------------------------------------------------------------------------
// API class
// ---------------------------------------------------------------------------

/** Timeout for the initial HTTP connection — mirrors the API_TIMEOUT env var used by the axios client. */
const CONNECTION_TIMEOUT_MS = parseInt(process.env.API_TIMEOUT ?? '30000', 10);

class OrchestratorApi {
  getBaseUrl(): string {
    return process.env.NEXT_PUBLIC_ORCHESTRATOR_URL ?? 'http://localhost:8000';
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
    const { message, conversationId, accessToken, refreshToken } = params;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    };
    if (refreshToken) {
      headers['X-Refresh-Token'] = refreshToken;
    }

    // Build a combined abort controller: fires on user cancel OR 30s timeout.
    const connectController = new AbortController();

    const timeoutId = setTimeout(
      () => connectController.abort(new DOMException('Connection timed out after 30s', 'TimeoutError')),
      CONNECTION_TIMEOUT_MS,
    );

    // Forward the caller's abort into the connection controller.
    const onCallerAbort = () => connectController.abort(signal.reason);
    if (signal.aborted) {
      connectController.abort(signal.reason);
    } else {
      signal.addEventListener('abort', onCallerAbort, { once: true });
    }

    let response: Response;
    try {
      response = await fetch(`${this.getBaseUrl()}/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ conversation_id: conversationId, message }),
        signal: connectController.signal,
      });
    } catch (err) {
      // Surface a clear message when the 30s timeout fires.
      if (connectController.signal.aborted && !signal.aborted) {
        throw new Error('Connection timed out after 30s');
      }
      throw err;
    } finally {
      // Timeout no longer needed once headers arrive.
      clearTimeout(timeoutId);
      signal.removeEventListener('abort', onCallerAbort);
    }

    const contentType = response.headers.get('content-type') ?? '';

    if (!response.ok) {
      // HTTP 429 with text/event-stream body — rate limit error via SSE
      if (contentType.includes('text/event-stream')) {
        await parseSSEStream(response, onEvent, signal);
        return;
      }

      // All other non-2xx responses return RFC 7807 JSON
      let problem: ProblemDetail = {};
      try {
        problem = (await response.json()) as ProblemDetail;
      } catch {
        // ignore parse failure
      }
      throw new Error(problem.detail ?? problem.title ?? `HTTP ${response.status}`);
    }

    // Stream reading uses the original caller signal — no timeout here.
    await parseSSEStream(response, onEvent, signal);
  }
}

export const orchestratorApi = new OrchestratorApi();
