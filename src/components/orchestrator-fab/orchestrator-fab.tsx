'use client';

import type { FC } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Fab, SvgIcon, Tooltip, alpha, useTheme } from '@mui/material';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';

import { useRouter } from 'src/lib/hooks/use-router';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths } from 'src/paths';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { safeGetItem, safeSetItem } from 'src/lib/utils/safe-storage';

/** Module: OrchestratorFab — draggable floating action button that navigates to the orchestrator page. Persists position to localStorage and clamps to viewport on resize. */

const FAB_SIZE = 56;
const VIEWPORT_MARGIN = 8;
const DRAG_THRESHOLD_PX = 5;

type Position = { x: number; y: number };

const clampToViewport = (pos: Position): Position => {
  if (typeof window === 'undefined') return pos;
  const maxX = window.innerWidth - FAB_SIZE - VIEWPORT_MARGIN;
  const maxY = window.innerHeight - FAB_SIZE - VIEWPORT_MARGIN;
  return {
    x: Math.max(VIEWPORT_MARGIN, Math.min(pos.x, maxX)),
    y: Math.max(VIEWPORT_MARGIN, Math.min(pos.y, maxY)),
  };
};

const computeDefaultPosition = (): Position => {
  if (typeof window === 'undefined') return { x: 0, y: 0 };
  return {
    x: window.innerWidth - FAB_SIZE - 24,
    y: window.innerHeight - FAB_SIZE - 24,
  };
};

export const OrchestratorFab: FC = () => {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const authUser = useAuthStore(state => state.user);

  const storageKey = authUser?.email
    ? `orchestrator-fab-position:${authUser.email}`
    : null;

  const fabRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Tracks an in-flight drag gesture. Uses a ref so pointermove handlers don't
  // re-create on every render — keeps the move handler hot.
  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  // Hydrate position from storage (or default to bottom-right) once on the client.
  useEffect(() => {
    let next: Position | null = null;
    if (storageKey) {
      const saved = safeGetItem(storageKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
            next = parsed;
          }
        } catch {
          // ignore corrupt entry — fall through to default
        }
      }
    }
    setPosition(clampToViewport(next ?? computeDefaultPosition()));
  }, [storageKey]);

  // Re-clamp when the viewport shrinks so the FAB doesn't end up off-screen.
  useEffect(() => {
    const onResize = () => {
      setPosition(prev => (prev ? clampToViewport(prev) : prev));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const fab = fabRef.current;
    if (!fab) return;
    // Ignore non-primary buttons so right-click / middle-click don't start a drag.
    if (e.button !== 0) return;

    fab.setPointerCapture(e.pointerId);
    const rect = fab.getBoundingClientRect();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      moved: false,
    };
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.moved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
      drag.moved = true;
      setIsDragging(true);
    }

    if (drag.moved) {
      setPosition(clampToViewport({ x: drag.origX + dx, y: drag.origY + dy }));
    }
  }, []);

  const finishDrag = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const fab = fabRef.current;
      if (fab?.hasPointerCapture(e.pointerId)) {
        fab.releasePointerCapture(e.pointerId);
      }

      if (drag.moved) {
        // Persist the resting position. The actual click that follows pointerup
        // is suppressed in handleClick by reading drag.moved.
        const rect = fabRef.current?.getBoundingClientRect();
        if (rect && storageKey) {
          safeSetItem(storageKey, JSON.stringify({ x: rect.left, y: rect.top }));
        }
      }

      drag.active = false;
      // Defer clearing `moved` to the next tick so the imminent click event
      // can read it and decide whether to suppress navigation.
      setTimeout(() => {
        drag.moved = false;
        setIsDragging(false);
      }, 0);
    },
    [storageKey]
  );

  const handleClick = useCallback(() => {
    // Suppress the synthetic click that fires after a drag-release.
    if (dragRef.current.moved) return;
    router.push(paths.dashboard.orchestrator);
  }, [router]);

  // Skip the FAB on the wizard route itself — it would just navigate to the page you're on.
  if (pathname.startsWith(paths.dashboard.orchestrator)) return null;

  // Avoid rendering until we know where to put it (prevents an SSR/CSR position flash).
  if (!position) return null;

  return (
    <Tooltip title='AI Orchestrator' placement='left' open={isDragging ? false : undefined}>
      <Fab
        ref={fabRef}
        aria-label='Open AI Orchestrator'
        disableRipple
        disableFocusRipple
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClick={handleClick}
        sx={{
          position: 'fixed',
          left: position.x,
          top: position.y,
          zIndex: theme => theme.zIndex.tooltip + 1,
          width: FAB_SIZE,
          height: FAB_SIZE,
          // No surface — just the spinning icon floats. All Fab default states
          // (idle / hover / active / focus) are forced transparent so the
          // circular chrome never peeks through.
          backgroundColor: 'transparent',
          border: 'none',
          boxShadow: 'none',
          touchAction: 'none', // let pointer events drive the drag on touch devices
          userSelect: 'none',
          transition: isDragging ? 'none' : 'transform 200ms ease',
          '&:hover': {
            backgroundColor: 'transparent',
            boxShadow: 'none',
            transform: isDragging ? 'none' : 'translateY(-2px)',
          },
          '&:active': {
            backgroundColor: 'transparent',
            boxShadow: 'none',
            transform: 'none',
          },
          '&:focus-visible': {
            backgroundColor: 'transparent',
            boxShadow: 'none',
          },
        }}
      >
        {/* Inline SVG so the glyph can take a linear-gradient fill — FontAwesome
            glyphs don't accept CSS gradients on `color`. */}
        <SvgIcon
          viewBox={`0 0 ${faConnectdevelop.icon[0]} ${faConnectdevelop.icon[1]}`}
          sx={{
            fontSize: 52,
            pointerEvents: 'none', // glyph never intercepts pointer events from the Fab
            animation: 'orchestrator-fab-spin 6s linear infinite',
            '@keyframes orchestrator-fab-spin': {
              from: { transform: 'rotate(0deg)' },
              to: { transform: 'rotate(360deg)' },
            },
          }}
        >
          <defs>
            <linearGradient id='orchestrator-fab-grad' x1='0%' y1='0%' x2='100%' y2='100%'>
              <stop offset='0%' stopColor='#ec4899' />
              <stop offset='50%' stopColor='#a855f7' />
              <stop offset='100%' stopColor={theme.palette.primary.main} />
            </linearGradient>
          </defs>
          <path d={faConnectdevelop.icon[4] as string} fill='url(#orchestrator-fab-grad)' />
        </SvgIcon>
      </Fab>
    </Tooltip>
  );
};
