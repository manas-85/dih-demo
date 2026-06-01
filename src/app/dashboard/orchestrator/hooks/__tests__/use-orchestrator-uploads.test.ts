/**
 * Unit tests for useOrchestratorUploads — per-chat-session upload state machine.
 *
 * State machine under test:
 *   queued → uploading → parsed
 *                      ↘ error
 *
 * Coverage:
 *  - addFiles transitions queued items into uploading
 *  - parsed result is exposed via parsedAttachments
 *  - error from the API is captured with a user-visible message
 *  - removeAttachment aborts an in-flight upload via AbortController
 *  - clear aborts all + empties state
 *  - pendingCount reflects only queued/uploading entries
 *  - Two files with the same name get unique IDs (React key safety)
 */

import { act, renderHook, waitFor } from '@testing-library/react';

import { useOrchestratorUploads } from '../use-orchestrator-uploads';
import { orchestratorApi, OrchestratorHttpError } from '@/app/api/orchestrator';
import { useAuthStore } from '@/lib/stores/auth-store';

// Mock the orchestrator API and the auth store so we don't hit the network.
jest.mock('@/app/api/orchestrator', () => ({
  orchestratorApi: { uploadDocument: jest.fn() },
  OrchestratorHttpError: class extends Error {
    statusCode: number;
    constructor(message: string, statusCode: number) {
      super(message);
      this.statusCode = statusCode;
    }
  },
}));
jest.mock('@/lib/stores/auth-store', () => ({
  useAuthStore: { getState: jest.fn() },
}));

const mockedUpload = orchestratorApi.uploadDocument as jest.MockedFunction<
  typeof orchestratorApi.uploadDocument
>;
const mockedAuth = useAuthStore.getState as jest.MockedFunction<typeof useAuthStore.getState>;

beforeEach(() => {
  jest.clearAllMocks();
  mockedAuth.mockReturnValue({ token: 'jwt-token' } as ReturnType<typeof useAuthStore.getState>);
});

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const makeFile = (name: string, content = 'hello') =>
  new File([content], name, { type: 'text/csv' });

const successResponse = (filename: string) => ({
  filename,
  mime_type: 'text/csv',
  byte_count: 5,
  page_count: 1,
  row_count: 1,
  truncated: false,
  summary: '1 page, 1 row',
  rendered: `# ${filename}\nrendered content`,
  token: 'mock-upload-token',
  extracted_at: '2026-05-20T00:00:00Z',
});

// ─────────────────────────────────────────────────────────────────────────────
// Tests
// ─────────────────────────────────────────────────────────────────────────────

describe('useOrchestratorUploads', () => {
  it('transitions queued → uploading → parsed on success', async () => {
    mockedUpload.mockResolvedValue(successResponse('a.csv'));
    const { result } = renderHook(() => useOrchestratorUploads());

    act(() => {
      result.current.addFiles([makeFile('a.csv')]);
    });

    // Immediately after addFiles, the entry exists.
    expect(result.current.attachments).toHaveLength(1);
    expect(['queued', 'uploading']).toContain(result.current.attachments[0].status);

    await waitFor(() => {
      expect(result.current.attachments[0].status).toBe('parsed');
    });
    expect(result.current.attachments[0].result?.filename).toBe('a.csv');
    expect(result.current.pendingCount).toBe(0);
  });

  it('exposes parsedAttachments shaped for the chat request body', async () => {
    mockedUpload.mockResolvedValue(successResponse('a.csv'));
    const { result } = renderHook(() => useOrchestratorUploads());

    act(() => {
      result.current.addFiles([makeFile('a.csv')]);
    });
    await waitFor(() => {
      expect(result.current.attachments[0].status).toBe('parsed');
    });

    expect(result.current.parsedAttachments).toEqual([
      {
        filename: 'a.csv',
        content: '# a.csv\nrendered content',
        token: 'mock-upload-token',
      },
    ]);
  });

  it('marks attachment as error when the API throws', async () => {
    mockedUpload.mockRejectedValue(new OrchestratorHttpError('rate limited', 429));
    const { result } = renderHook(() => useOrchestratorUploads());

    act(() => {
      result.current.addFiles([makeFile('a.csv')]);
    });
    await waitFor(() => {
      expect(result.current.attachments[0].status).toBe('error');
    });

    expect(result.current.attachments[0].errorMessage).toBe('rate limited');
    expect(result.current.parsedAttachments).toEqual([]);
  });

  it('removeAttachment drops the entry and aborts in-flight upload', async () => {
    let abortReceived: AbortSignal | undefined;
    mockedUpload.mockImplementation((_file, _token, signal) => {
      abortReceived = signal;
      return new Promise(() => {
        /* never resolves — we abort instead */
      });
    });

    const { result } = renderHook(() => useOrchestratorUploads());
    act(() => {
      result.current.addFiles([makeFile('a.csv')]);
    });

    await waitFor(() => expect(result.current.attachments).toHaveLength(1));
    const id = result.current.attachments[0].id;

    act(() => {
      result.current.removeAttachment(id);
    });

    expect(result.current.attachments).toHaveLength(0);
    expect(abortReceived?.aborted).toBe(true);
  });

  it('clear() removes everything and aborts every in-flight upload', async () => {
    const aborts: AbortSignal[] = [];
    mockedUpload.mockImplementation((_file, _token, signal) => {
      if (signal) aborts.push(signal);
      return new Promise(() => {});
    });

    const { result } = renderHook(() => useOrchestratorUploads());
    act(() => {
      result.current.addFiles([makeFile('a.csv'), makeFile('b.csv')]);
    });

    await waitFor(() => expect(result.current.attachments).toHaveLength(2));

    act(() => {
      result.current.clear();
    });

    expect(result.current.attachments).toHaveLength(0);
    expect(aborts.every((s) => s.aborted)).toBe(true);
  });

  it('pendingCount only counts queued/uploading entries', async () => {
    let resolveFirst: ((v: ReturnType<typeof successResponse>) => void) | undefined;
    mockedUpload
      .mockImplementationOnce(
        () =>
          new Promise((res) => {
            resolveFirst = res;
          }),
      )
      .mockResolvedValueOnce(successResponse('b.csv'));

    const { result } = renderHook(() => useOrchestratorUploads());
    act(() => {
      result.current.addFiles([makeFile('a.csv'), makeFile('b.csv')]);
    });

    // b.csv resolves quickly; a.csv is still pending (queued or uploading).
    await waitFor(() => {
      const statuses = result.current.attachments.map((a) => a.status);
      expect(statuses).toContain('parsed');
      expect(statuses.some((s) => s === 'queued' || s === 'uploading')).toBe(true);
    });
    expect(result.current.pendingCount).toBe(1);

    // Resolve a.csv — pendingCount goes to 0.
    await act(async () => {
      resolveFirst?.(successResponse('a.csv'));
    });
    await waitFor(() => expect(result.current.pendingCount).toBe(0));
  });

  it('assigns unique ids when same-named files are dropped at once', async () => {
    mockedUpload.mockResolvedValue(successResponse('dup.csv'));
    const { result } = renderHook(() => useOrchestratorUploads());

    act(() => {
      result.current.addFiles([makeFile('dup.csv'), makeFile('dup.csv')]);
    });

    expect(result.current.attachments).toHaveLength(2);
    expect(result.current.attachments[0].id).not.toBe(result.current.attachments[1].id);
  });

  it('marks error when auth token is missing', async () => {
    mockedAuth.mockReturnValue({ token: null } as ReturnType<typeof useAuthStore.getState>);
    const { result } = renderHook(() => useOrchestratorUploads());

    await act(async () => {
      result.current.addFiles([makeFile('a.csv')]);
    });
    await waitFor(() => {
      expect(result.current.attachments[0].status).toBe('error');
    });
    expect(result.current.attachments[0].errorMessage).toMatch(/authenticated/i);
    expect(mockedUpload).not.toHaveBeenCalled();
  });
});
