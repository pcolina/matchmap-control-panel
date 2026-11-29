@AGENTS.md

## Messages

- Every error, warning and notice message is shown as a toast through `NotificationStore` (`src/app/core/notifications/notification.store.ts`). Do not show them as inline text, inline `role="alert"` elements or field error labels.
- Field state (red border, `aria-invalid`) may mark the field that failed, but the message itself is always a toast.
- Confirmations that ask the user to decide (for example, leaving a form without saving) are dialogs, not toasts.

## Modals

- Footer buttons of every modal sit on the right (`justify-content: flex-end`), with 15px between them (`gap: 15px`).
- In confirmation modals, the space between the text and the footer is 3rem (`gap: 3rem` on the content). Modals keep this height so the text does not touch the buttons.
