/**
 * Bridge for API layer to trigger logout when 401 + refresh fails.
 * AuthProvider registers its logout; api interceptor calls trigger() after clearing storage.
 * Deferred so redirect runs after React and navigation are ready.
 */
let handler: (() => void) | null = null;

export function setOnUnauthorized(callback: (() => void) | null): void {
  handler = callback;
}

export function triggerOnUnauthorized(): void {
  const fn = handler;
  handler = null;
  if (fn) {
    setTimeout(() => {
      try {
        fn();
      } catch (e) {
        console.warn('[on-unauthorized] handler error', e);
      }
    }, 0);
  }
}
