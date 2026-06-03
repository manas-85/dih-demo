'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Theme } from '@mui/material';
import type { DocumentParsePreview } from '@/app/api/orchestrator';
import { orchestratorApi, OrchestratorHttpError } from '@/app/api/orchestrator';
import { useAuthStore } from '@/lib/stores/auth-store';

/**
 * Single-document upload tracked per chat session. The state machine is:
 *
 *   idle → uploading → parsed
 *                    ↘ error
 *
 * Only one document can be attached per conversation, and only before the
 * first message is sent (`conversation_id` is null).
 */
export interface PendingAttachment {
  id: string;
  filename: string;
  size: number;
  status: 'queued' | 'uploading' | 'parsed' | 'error';
  result?: DocumentParsePreview;
  errorMessage?: string;
}

export const MAX_ATTACHMENTS = 1;
export const ATTACH_LIMIT_MESSAGE = 'One document per conversation';

const FILE_TYPE_LABEL: Record<string, { palette: 'success' | 'info' | 'error' | 'warning'; label: string }> = {
  xlsx: { palette: 'success', label: 'Spreadsheet' },
  xls: { palette: 'success', label: 'Spreadsheet' },
  csv: { palette: 'success', label: 'Spreadsheet' },
  docx: { palette: 'info', label: 'Document' },
  doc: { palette: 'info', label: 'Document' },
  pdf: { palette: 'error', label: 'PDF' },
  txt: { palette: 'warning', label: 'Text' },
  md: { palette: 'warning', label: 'Markdown' },
};

export function getFileTypeMeta(ext: string, theme: Theme): { color: string; label: string } {
  const match = FILE_TYPE_LABEL[ext];
  if (!match) return { color: theme.palette.grey[500], label: ext.toUpperCase() || 'File' };
  return { color: theme.palette[match.palette].main, label: match.label };
}

export interface UseOrchestratorUploadsApi {
  attachments: PendingAttachment[];
  pendingCount: number;
  /** True when the document limit has been reached. */
  atLimit: boolean;
  /** The parsed document_text to send on the first chat turn — null if no document. */
  documentText: string | null;
  /** The original filename to send on the first chat turn. */
  documentFilename: string | null;
  /** Human-readable summary from the parse preview (e.g. "3 pages, 42 rows, 1.2 MB"). */
  documentSummary: string | null;
  /** True when the document was truncated server-side. */
  documentTruncated: boolean;
  addFiles: (files: File[]) => void;
  removeAttachment: (id: string) => void;
  clear: () => void;
}

let _nextId = 0;
function generateId(): string {
  return `att-${Date.now()}-${++_nextId}`;
}

export function useOrchestratorUploads(): UseOrchestratorUploadsApi {
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    const controllers = abortControllersRef.current;
    return () => {
      controllers.forEach((c) => c.abort());
      controllers.clear();
    };
  }, []);

  const update = useCallback(
    (id: string, patch: Partial<PendingAttachment>) => {
      setAttachments((prev) =>
        prev.map((att) => (att.id === id ? { ...att, ...patch } : att)),
      );
    },
    [],
  );

  const uploadOne = useCallback(
    async (id: string, file: File) => {
      const { token } = useAuthStore.getState();
      if (!token) {
        update(id, { status: 'error', errorMessage: 'Not authenticated' });
        return;
      }

      const controller = new AbortController();
      abortControllersRef.current.set(id, controller);
      update(id, { status: 'uploading' });

      try {
        const result = await orchestratorApi.uploadDocument(
          file,
          token,
          controller.signal,
        );
        update(id, { status: 'parsed', result });
      } catch (err) {
        if (controller.signal.aborted) return;
        const message =
          err instanceof OrchestratorHttpError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Upload failed';
        update(id, { status: 'error', errorMessage: message });
      } finally {
        abortControllersRef.current.delete(id);
      }
    },
    [update],
  );

  const addFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;
      const toUpload: { id: string; file: File }[] = [];
      setAttachments((prev) => {
        const remaining = MAX_ATTACHMENTS - prev.length;
        if (remaining <= 0) return prev;
        const accepted = files.slice(0, remaining);
        const queued: PendingAttachment[] = accepted.map((file) => ({
          id: generateId(),
          filename: file.name,
          size: file.size,
          status: 'queued',
        }));
        for (let i = 0; i < queued.length; i += 1) {
          const entry = queued[i];
          const file = accepted[i];
          if (entry && file) {
            toUpload.push({ id: entry.id, file });
          }
        }
        return [...prev, ...queued];
      });
      for (const { id, file } of toUpload) {
        void uploadOne(id, file);
      }
    },
    [uploadOne],
  );

  const removeAttachment = useCallback((id: string) => {
    const controller = abortControllersRef.current.get(id);
    if (controller) {
      controller.abort();
      abortControllersRef.current.delete(id);
    }
    setAttachments((prev) => prev.filter((att) => att.id !== id));
  }, []);

  const clear = useCallback(() => {
    abortControllersRef.current.forEach((c) => c.abort());
    abortControllersRef.current.clear();
    setAttachments([]);
  }, []);

  const pendingCount = attachments.filter(
    (att) => att.status === 'queued' || att.status === 'uploading',
  ).length;

  const parsed = attachments.find(
    (att): att is PendingAttachment & { result: DocumentParsePreview } =>
      att.status === 'parsed' && att.result !== undefined,
  );

  const documentText = parsed?.result.document_text ?? null;
  const documentFilename = parsed?.result.filename ?? null;
  const documentSummary = parsed?.result.summary ?? null;
  const documentTruncated = parsed?.result.truncated ?? false;

  const atLimit = attachments.length >= MAX_ATTACHMENTS;

  return {
    attachments,
    pendingCount,
    atLimit,
    documentText,
    documentFilename,
    documentSummary,
    documentTruncated,
    addFiles,
    removeAttachment,
    clear,
  };
}
