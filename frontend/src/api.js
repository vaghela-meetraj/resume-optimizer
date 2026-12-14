const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, retryable = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryable = retryable;
  }
}

export function isSafeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function checkHealth(signal) {
  const res = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    signal,
  });
  if (!res.ok) {
    throw new Error(`Health check returned ${res.status}`);
  }
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Unexpected non-JSON health response');
  }
  return res.json();
}

export async function analyzeResume(formData, { timeoutMs = 75000 } = {}) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    let data = null;
    if (contentType.includes('application/json')) {
      try {
        data = await response.json();
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      if (response.status === 413) {
        throw new ApiError(data?.error || 'File too large (max 5MB).', {
          status: 413,
          retryable: false,
        });
      }
      if (response.status === 429) {
        throw new ApiError(
          data?.error || 'Too many requests right now. Please wait a minute and try again.',
          { status: 429, retryable: true }
        );
      }
      if (response.status === 502 || response.status === 503 || response.status === 504) {
        throw new ApiError(
          'The server is waking up or took too long to respond. It should be ready now - please retry.',
          { status: response.status, retryable: true }
        );
      }
      throw new ApiError(
        data?.error || 'Something went wrong during analysis. Please try again.',
        { status: response.status, retryable: response.status >= 500 }
      );
    }

    if (!data) {
      throw new ApiError('Server returned an unexpected response format. Please try again.', {
        status: response.status,
        retryable: true,
      });
    }

    return data;
  } catch (err) {
    if (err instanceof ApiError) {
      throw err;
    }
    if (err?.name === 'AbortError') {
      throw new ApiError(
        'The server took too long to respond (possibly a cold start). Please click Retry.',
        { status: 504, retryable: true }
      );
    }
    throw new ApiError(
      'Unable to reach the analysis server. Please check your connection and try again.',
      { status: 0, retryable: true }
    );
  } finally {
    window.clearTimeout(timer);
  }
}
