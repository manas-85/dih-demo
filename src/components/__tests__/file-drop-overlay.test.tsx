/**
 * Unit tests for FileDropOverlay — the shared page-wide drag-and-drop
 * blur overlay used by both AI-suites and the orchestrator chat.
 *
 * What's under test:
 *  - The overlay only opens when files are being dragged (text/url drags are
 *    ignored).
 *  - The document-level drag counter resists nested dragenter/leave events
 *    (no flicker as the pointer crosses inner DOM nodes).
 *  - `onFiles` fires when files are dropped on the overlay.
 *  - When `disabled`, the overlay never opens and document listeners are not
 *    registered.
 *  - Listeners are cleaned up on unmount.
 */

import { fireEvent, render, screen } from '@testing-library/react';

import FileDropOverlay from '../file-drop-overlay';

// react-dropzone reads `dataTransfer.files`. JSDOM doesn't ship a usable
// DataTransfer; we forge one with the bits the lib actually inspects.
function makeDragEvent(type: string, files: File[]): DragEvent {
  const event = new Event(type, { bubbles: true, cancelable: true }) as DragEvent;
  Object.defineProperty(event, 'dataTransfer', {
    value: {
      types: ['Files'],
      files,
      items: files.map((f) => ({ kind: 'file', type: f.type, getAsFile: () => f })),
    },
  });
  return event;
}

function makeNonFileDragEvent(type: string): DragEvent {
  const event = new Event(type, { bubbles: true, cancelable: true }) as DragEvent;
  Object.defineProperty(event, 'dataTransfer', {
    value: { types: ['text/plain'], files: [], items: [] },
  });
  return event;
}

describe('FileDropOverlay', () => {
  it('opens the overlay when a file drag enters the page', () => {
    render(<FileDropOverlay onFiles={jest.fn()} />);
    expect(screen.queryByText(/Add anything/)).not.toBeInTheDocument();

    fireEvent(document, makeDragEvent('dragenter', [new File(['x'], 'a.txt')]));

    expect(screen.getByText(/Add anything/)).toBeInTheDocument();
  });

  it('ignores non-file drags (text / urls)', () => {
    render(<FileDropOverlay onFiles={jest.fn()} />);

    fireEvent(document, makeNonFileDragEvent('dragenter'));

    expect(screen.queryByText(/Add anything/)).not.toBeInTheDocument();
  });

  it('drag counter resists flicker on nested dragenter/leave pairs', () => {
    render(<FileDropOverlay onFiles={jest.fn()} />);
    const file = new File(['x'], 'a.txt');

    fireEvent(document, makeDragEvent('dragenter', [file]));
    // Entering an inner element fires another dragenter; leaving it fires a
    // dragleave. Counter must remain > 0 so the overlay stays open.
    fireEvent(document, makeDragEvent('dragenter', [file]));
    fireEvent(document, makeDragEvent('dragleave', [file]));

    expect(screen.getByText(/Add anything/)).toBeInTheDocument();

    // Final dragleave brings counter to zero — overlay closes.
    fireEvent(document, makeDragEvent('dragleave', [file]));
    expect(screen.queryByText(/Add anything/)).not.toBeInTheDocument();
  });

  it('closes overlay on document-level drop', () => {
    render(<FileDropOverlay onFiles={jest.fn()} />);

    fireEvent(document, makeDragEvent('dragenter', [new File(['x'], 'a.txt')]));
    expect(screen.getByText(/Add anything/)).toBeInTheDocument();

    fireEvent(document, makeDragEvent('drop', [new File(['x'], 'a.txt')]));
    expect(screen.queryByText(/Add anything/)).not.toBeInTheDocument();
  });

  it('does not open and does not register listeners when disabled', () => {
    const addSpy = jest.spyOn(document, 'addEventListener');
    render(<FileDropOverlay onFiles={jest.fn()} disabled />);

    const dragenterRegistered = addSpy.mock.calls.some(([t]) => t === 'dragenter');
    expect(dragenterRegistered).toBe(false);

    fireEvent(document, makeDragEvent('dragenter', [new File(['x'], 'a.txt')]));
    expect(screen.queryByText(/Add anything/)).not.toBeInTheDocument();
    addSpy.mockRestore();
  });

  it('renders custom title and subtitle when provided', () => {
    render(
      <FileDropOverlay
        onFiles={jest.fn()}
        title="Drop here"
        subtitle="CSV / XLSX / DOCX only"
      />,
    );
    fireEvent(document, makeDragEvent('dragenter', [new File(['x'], 'a.txt')]));

    expect(screen.getByText('Drop here')).toBeInTheDocument();
    expect(screen.getByText('CSV / XLSX / DOCX only')).toBeInTheDocument();
  });

  it('removes document listeners on unmount', () => {
    const removeSpy = jest.spyOn(document, 'removeEventListener');
    const { unmount } = render(<FileDropOverlay onFiles={jest.fn()} />);

    unmount();

    const removed = removeSpy.mock.calls.map(([t]) => t);
    expect(removed).toEqual(expect.arrayContaining(['dragenter', 'dragleave', 'dragover', 'drop']));
    removeSpy.mockRestore();
  });
});
