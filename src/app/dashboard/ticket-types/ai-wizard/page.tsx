'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';

/**
 * Module: AIWizardPage — ticket-type AI wizard entry point.
 * Redirects to the unified orchestrator with ticket-types context.
 */

/** Redirect page — immediately replaces the current route with the orchestrator page,
 *  passing `context=ticket-types` so the orchestrator renders ticket-type-specific
 *  breadcrumbs and hides the new-conversation button. Returns null because no UI
 *  is needed; the redirect fires on mount via useEffect. */
export default function AIWizardPage(): React.JSX.Element | null {
  const router = useRouter();

  useEffect(() => {
    // Uses replace (not push) so this intermediate redirect page doesn't
    // appear in the browser history — pressing Back skips past it.
    router.replace(`${paths.dashboard.orchestrator}?context=ticket-types`);
  }, [router]);

  return null;
}
