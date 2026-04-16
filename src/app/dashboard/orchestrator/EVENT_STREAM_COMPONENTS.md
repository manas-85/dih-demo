# Orchestrator Event Stream → Component Mapping

## Overview

**Event handling:** `hooks/use-orchestrator-chat.ts` (`handleEvent()`)  
**Component rendering:** `components/assistant-bubble.tsx`

---

## Visual Components (render in chat)

| Event Type | Rendered Component | File |
|---|---|---|
| `token` | Streamed text in the bubble | `components/assistant-bubble.tsx:125-142` |
| `thinking` | `ThinkingIndicator` | `components/thinking-indicator.tsx` |
| `tool_call` | `ToolCallCard` | `components/tool-call-card.tsx` |
| `tool_result` | Inside `ToolCallCard` (paired by `call_id`) | `components/tool-call-card.tsx:73-157` |
| `status` | `StatusIndicator` | `components/status-indicator.tsx` |
| `progress` | `ProgressCard` | `components/progress-card.tsx` |
| `table_data` | `DataTableCard` (array — multiple tables) | `components/data-table-card.tsx` |
| `form_data` | `FormCard` | `components/form-card.tsx` |
| `field_info` | `FieldInfoCard` | `components/field-info-card.tsx` |
| `error` | `ErrorCard` | `components/error-card.tsx` |
| `confirmation` | `ConfirmationCard` | `components/confirmation-card.tsx` |
| `result_card` | `ResultCard` | `components/result-card.tsx` |
| `disambiguation` | `DisambiguationCard` | `components/disambiguation-card.tsx` |

---

## State-only Events (no UI rendered)

| Event Type | Effect |
|---|---|
| `metadata` | Updates session metadata / token counts |
| `token_refresh` | Refreshes auth token silently |
| `done` | Finalizes the message, stops streaming |

---

## Render Order in AssistantBubble

1. `ProgressCard` (top)
2. Response bubble → streamed text + `ThinkingIndicator` + `ToolCallCard`(s)
3. `DataTableCard`(s)
4. `FieldInfoCard`
5. `FormCard`
6. `StatusIndicator`
7. `ErrorCard`
8. `ConfirmationCard`
9. `ResultCard`
10. `DisambiguationCard` (bottom)

---

## Key Architecture Notes

- **`token`** events accumulate in `message.content` and stream progressively into the bubble.
- **`tool_result`** is paired with its `tool_call` via `call_id` — both render inside the same `ToolCallCard`.
- **`thinking`** shows as an inline spinner while streaming; collapses into an expandable block when complete.
- **`table_data`** is an array — multiple `DataTableCard`s can render in a single message.
- All event data is accumulated into the `ChatMessage` interface (`types/orchestrator.ts:155-177`); `AssistantBubble` conditionally renders components based on which properties are present.
