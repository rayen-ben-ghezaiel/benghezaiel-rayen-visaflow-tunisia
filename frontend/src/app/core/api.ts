/**
 * Base path of the REST API. It is relative on purpose:
 * - in Docker, Nginx proxies /api to the Express container;
 * - with `ng serve`, proxy.conf.json forwards /api to http://localhost:5000.
 */
export const API_URL = '/api';

/** Extracts a readable message from an HttpErrorResponse returned by our API. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const body = (error as { error?: { message?: unknown; details?: unknown } } | null)?.error;
  if (body && typeof body.message === 'string') {
    const details = Array.isArray(body.details) ? ` ${body.details.join(' ')}` : '';
    return `${body.message}.${details}`.replace('..', '.');
  }
  return fallback;
}
