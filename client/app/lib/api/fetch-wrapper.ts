import type { APIResponse } from '@/types';

export async function apiFetch<T>(
  initialUrl: string,
  options?: RequestInit,
): Promise<APIResponse<T>> {
  const url = getApiUrl(initialUrl);

  const response = await fetch(url, {
    cache: 'no-store',
    ...options,
    body: transformRequestBody(options?.body),
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const result: APIResponse<T> = await response.json();

  return transformKeysToCamelCase(result) as APIResponse<T>;
}

export function transformRequestBody(body: BodyInit | null | undefined) {
  if (typeof body !== 'string') {
    return body;
  }

  try {
    return JSON.stringify(toSnakeCase(JSON.parse(body)));
  } catch {
    return body;
  }
}

function toSnakeCase(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(toSnakeCase);
  }

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        key.replace(/[A-Z]/g, (character) => `_${character.toLowerCase()}`),
        toSnakeCase(nestedValue),
      ]),
    );
  }

  return value;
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

function getApiUrl(url: string) {
  try {
    new URL(url);
    return url;
  } catch {
    const path = url.startsWith('/') ? url.slice(1) : url;
    const apiBaseUrl =
      typeof window === 'undefined' ? process.env.API_URL : undefined;

    if (apiBaseUrl) {
      return `${apiBaseUrl.replace(/\/$/, '')}/${path}`;
    }

    return `/api/${path}`;
  }
}
