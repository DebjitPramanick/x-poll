import type { APIResponse } from '@/types';

export async function apiFetch<T>(
  url: string,
  options?: RequestInit,
): Promise<APIResponse<T>> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    cache: 'no-store',
  });

  const result: APIResponse<T> = await response.json();

  return transformKeysToCamelCase(result) as APIResponse<T>;
}

function toCamelCase(key: string): string {
  return key.replace(/_([a-z])/g, (_, char) => char.toUpperCase());
}

export function transformKeysToCamelCase(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(transformKeysToCamelCase);
  }

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, val]) => [
        toCamelCase(key),
        transformKeysToCamelCase(val),
      ]),
    );
  }

  return value;
}
