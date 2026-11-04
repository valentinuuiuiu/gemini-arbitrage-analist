/**
 * Helper module for safe HTTP POST API response handling and request parsing.
 * Explicitly checks response status before parsing and wraps JSON parsing in try-catch
 * to capture and log any 'Internal Server Error' or non-JSON payloads (avoiding SyntaxError).
 */

export interface SafeApiResponse<T = any> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  rawText?: string;
}

/**
 * Safely parses the JSON response from an HTTP Response object.
 * Explicitly checks response status and wraps JSON.parse in a try-catch block.
 */
export async function safeParseJsonResponse<T = any>(res: Response): Promise<SafeApiResponse<T>> {
  let text = '';
  try {
    text = await res.text();
  } catch (readErr) {
    console.error(`Failed to read response body (status ${res.status}):`, readErr);
    return {
      ok: false,
      status: res.status,
      data: null,
      error: `Failed to read response stream (status ${res.status})`,
    };
  }

  // Explicit status check logging
  if (!res.ok) {
    console.error(`POST response error status ${res.status} (${res.statusText}):`, text.slice(0, 500));
  }

  try {
    const data = text ? (JSON.parse(text) as T) : null;
    if (!res.ok) {
      const errMsg =
        (data as any)?.error ||
        (data as any)?.message ||
        `Internal Server Error (${res.status}): ${text.slice(0, 150) || res.statusText}`;
      return { ok: false, status: res.status, data, error: errMsg, rawText: text };
    }
    return { ok: true, status: res.status, data };
  } catch (parseError) {
    console.error(
      `Captured non-JSON payload or Internal Server Error (status ${res.status}):`,
      text.slice(0, 500),
      parseError
    );
    return {
      ok: false,
      status: res.status,
      data: null,
      error: `Server error (${res.status}): ${text.slice(0, 150) || 'Internal Server Error'}`,
      rawText: text,
    };
  }
}

/**
 * Safely parses JSON body from incoming Request/NextRequest in API routes.
 */
export async function safeParseRequestBody<T = any>(req: Request): Promise<{ data: T | null; error?: string }> {
  try {
    const text = await req.text();
    if (!text || !text.trim()) {
      return { data: {} as T };
    }
    const data = JSON.parse(text) as T;
    return { data };
  } catch (err) {
    console.error('Failed to parse incoming request JSON body (Internal Server Error / invalid payload):', err);
    return { data: null, error: 'Invalid JSON request body' };
  }
}
