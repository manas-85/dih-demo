/**
 * Unit tests for useOrchestratorUploads — single-document upload state machine.
 *
 * State machine under test:
 *   queued → uploading → parsed
 *                      ↘ error
 *
 * Coverage:
 *  - addFiles transitions queued items into uploading
 *  - parsed result exposes documentText / documentFilename / documentSummary
 *  - error from the API is captured with a user-visible message
 *  - removeAttachment aborts an in-flight upload via AbortController
 *  - clear aborts all + empties state
 *  - pendingCount reflects only queued/uploading entries
 *  - Only one document allowed (MAX_ATTACHMENTS = 1)
 */

import { act, renderHook, waitFor } from '@testing-library/react';

import { useOrchestratorUploads } from '../use-orchestrator-uploads';
import { orchestratorApi, OrchestratorHttpError } from '@/app/api/orchestrator';
import { useAuthStore } from '@/lib/stores/auth-store';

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

const makeFile = (name: string, content = 'hello') =>
  new File([content], name, { type: 'text/csv' });

const successResponse = (filename: string) => ({
  filename,
  summary: '1 page, 1 row',
  document_text: `<<<DOC[id=test]\n# ${filename}\n>>>END[id=test]\n`,
  byte_count: 5,
  page_count: 1,
  row_count: 1,
  truncated: false,
});

describe('useOrchestratorUploads', () => {
  it('transitions queued → uploading → parsed on success', async () => {
    mockedUpload.mockResolvedValue(successResponse('a.csv'));
    const { result } = renderHook(() => useOrchestratorUploads());

    act(() => {
      result.current.addFiles([makeFile('a.csv')]);
    });

    expect(result.current.attachments).toHaveLength(1);
    expect(['queued', 'uploading']).toContain(result.current.attachments[0].status);

    await waitFor(() => {
      expect(result.current.attachments[0].status).toBe('parsed');
    });
    expect(result.current.attachments[0].result?.filename).toBe('a.csv');
    expect(result.current.pendingCount).toBe(0);
  });

  it('exposes documentText/documentFilename/documentSummary after parsing', async () => {
    mockedUpload.mockResolvedValue(successResponse('report.pdf'));
    const { result } = renderHook(() => useOrchestratorUploads());

    act(() => {
      result.current.addFiles([makeFile('report.pdf')]);
    });
    await waitFor(() => {
      expect(result.current.attachments[0].status).toBe('parsed');
    });

    expect(result.current.documentText).toBe(
      '<<<DOC[id=test]\n# report.pdf\n>>>END[id=test]\n',
    );
    expect(result.current.documentFilename).toBe('report.pdf');
    expect(result.current.documentSummary).toBe('1 page, 1 row');
    expect(result.current.documentTruncated).toBe(false);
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
    expect(result.current.documentText).toBeNull();
  });

  it('removeAttachment drops the entry and aborts in-flight upload', async () => {
    let abortReceived: AbortSignal | undefined;
    mockedUpload.mockImplementation((_file, _token, signal) => {
      abortReceived = signal;
      return new Promise(() => {});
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

  it('clear() removes the document and aborts in-flight upload', async () => {
    const aborts: AbortSignal[] = [];
    mockedUpload.mockImplementation((_file, _token, signal) => {
      if (signal) aborts.push(signal);
      return new Promise(() => {});
    });

    const { result } = renderHook(() => useOrchestratorUploads());
    act(() => {
      result.current.addFiles([makeFile('a.csv')]);
    });

    await waitFor(() => expect(result.current.attachments).toHaveLength(1));

    act(() => {
      result.current.clear();
    });

    expect(result.current.attachments).toHaveLength(0);
    expect(aborts.every((s) => s.aborted)).toBe(true);
  });

  it('only allows one document (MAX_ATTACHMENTS = 1)', async () => {
    mockedUpload.mockResolvedValue(successResponse('a.csv'));
    const { result } = renderHook(() => useOrchestratorUploads());

    act(() => {
      result.current.addFiles([makeFile('a.csv'), makeFile('b.csv')]);
    });

    expect(result.current.attachments).toHaveLength(1);
    expect(result.current.attachments[0].filename).toBe('a.csv');
    expect(result.current.atLimit).toBe(true);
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
