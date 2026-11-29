@AGENTS.md

## Messages

- Every error, warning and notice message is shown as a toast through `NotificationStore` (`src/app/core/notifications/notification.store.ts`). Do not show them as inline text, inline `role="alert"` elements or field error labels.
- Field state (red border, `aria-invalid`) may mark the field that failed, but the message itself is always a toast.
- Confirmations that ask the user to decide (for example, leaving a form without saving) are dialogs, not toasts.
