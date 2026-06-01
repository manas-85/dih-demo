'use client';

import { useCallback, useRef, useState } from 'react';
import type { Theme } from '@mui/material';
import type { ChatAttachment, UploadResponse } from '@/app/api/orchestrator';
import { orchestratorApi, OrchestratorHttpError } from '@/app/api/orchestrator';
import { useAuthStore } from '@/lib/stores/auth-store';

/**
 * Pending / completed upload tracked per chat session. The state machine is:
 *
 *   queued → uploading → parsed
 *                      ↘ error
 *
 * A unique client-side `id` distinguishes entries before the server returns
 * a filename — two users dropping `report.csv` simultaneously would otherwise
 * collide in React's keying.
 */
export interface PendingAttachment {
  id: string;
  filename: string;
  /** Byte size for display. */
  size: number;
  status: 'queued' | 'uploading' | 'parsed' | 'error';
  /** Populated when status === 'parsed'. */
  result?: UploadResponse;
  /** Populated when status === 'error'. */
  errorMessage?: string;
}

export const MAX_ATTACHMENTS = 2;
export const ATTACH_LIMIT_MESSAGE = `Maximum ${MAX_ATTACHMENTS} files allowed`;

const FILE_TYPE_LABEL: Record<string, { palette: 'success' | 'info'; label: string }> = {
  xlsx: { palette: 'success', label: 'Spreadsheet' },
  xls: { palette: 'success', label: 'Spreadsheet' },
  csv: { palette: 'success', label: 'Spreadsheet' },
  docx: { palette: 'info', label: 'Document' },
  doc: { palette: 'info', label: 'Document' },
};

export function getFileTypeMeta(ext: string, theme: Theme): { color: string; label: string } {
  const match = FILE_TYPE_LABEL[ext];
  if (!match) return { color: theme.palette.grey[500], label: ext.toUpperCase() || 'File' };
  return { color: theme.palette[match.palette].main, label: match.label };
}

export interface UseOrchestratorUploadsApi {
  attachments: PendingAttachment[];
  /** True while at least one upload is in 'queued' or 'uploading'. */
  pendingCount: number;
  /** Parsed attachments shaped for inclusion in streamChat's `attachments`. */
  parsedAttachments: ChatAttachment[];
  /** True when the attachment limit has been reached. */
  atLimit: boolean;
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
  // Track in-flight uploads so we can abort them when removeAttachment is called.
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());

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
        // Aborts (user removed the chip mid-upload) are silent — the entry
        // has already been removed in removeAttachment.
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

  const parsedAttachments: ChatAttachment[] = attachments
    .filter((att): att is PendingAttachment & { result: UploadResponse } =>
      att.status === 'parsed' && att.result !== undefined,
    )
    .map((att) => ({
      filename: att.result.filename,
      content: att.result.rendered,
      // The backend signs a token over (tenant, user, content_hash, expiry)
      // and refuses to hydrate attachments whose token does not verify.
      // Echo it verbatim from the /chat/uploads response.
      token: att.result.token,
    }));

  const atLimit = attachments.length >= MAX_ATTACHMENTS;

  return {
    attachments,
    pendingCount,
    parsedAttachments,
    atLimit,
    addFiles,
    removeAttachment,
    clear,
  };
}
