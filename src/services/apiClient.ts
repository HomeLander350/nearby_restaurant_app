import { env } from '../config/env';

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions extends RequestInit {
  accessToken?: string;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!env.apiBaseUrl) {
    throw new ApiError('EXPO_PUBLIC_API_BASE_URL is not configured.');
  }

  const { accessToken, headers, ...requestOptions } = options;
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...requestOptions,
    headers: {
      Accept: 'application/json',
      ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
  });

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => undefined) as { message?: string } | undefined;
  if (!response.ok) throw new ApiError(payload?.message ?? 'The server could not complete this request.', response.status);
  return payload as T;
}
