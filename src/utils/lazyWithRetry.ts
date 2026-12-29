import {lazy, type ComponentType, type LazyExoticComponent} from 'react';

const DEFAULT_RETRIES = 2;
const DEFAULT_RETRY_DELAY_MS = 350;

/**
 * Wraps React.lazy with automatic retries for transient dynamic-import errors
 * (e.g. "Failed to fetch dynamically imported module" after a dev-server restart
 * or brief network hiccup). Does not touch localStorage.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{default: T}>,
  retries: number = DEFAULT_RETRIES,
): LazyExoticComponent<T> {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < retries) {
          await new Promise((resolve) =>
            setTimeout(resolve, DEFAULT_RETRY_DELAY_MS * (attempt + 1)),
          );
        }
      }
    }
    throw lastError;
  });
}
