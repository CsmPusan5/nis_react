import { createAction, type Middleware } from '@reduxjs/toolkit';

const STORAGE_KEY = 'team-task-tracker:tasks-api-cache:v1';
const CACHE_VERSION = 1;
export const TASKS_CACHE_MAX_AGE_MS = 5 * 60 * 1000;

interface PersistedTasksCache {
  version: number;
  savedAt: number;
  state: unknown;
}

export const tasksCacheRehydrated = createAction<unknown>('tasksCache/rehydrated');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function readPersistedTasksCache(): unknown | undefined {
  if (typeof window === 'undefined') return undefined;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return undefined;
    }

    const cache = parsed as unknown as PersistedTasksCache;
    const age = Date.now() - cache.savedAt;
    const hasQueries = isRecord(cache.state) && isRecord(cache.state.queries);

    if (
      cache.version !== CACHE_VERSION
      || typeof cache.savedAt !== 'number'
      || age < 0
      || age > TASKS_CACHE_MAX_AGE_MS
      || !hasQueries
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
      return undefined;
    }

    return cache.state;
  } catch {
    return undefined;
  }
}

export const tasksCachePersistenceMiddleware: Middleware = (middlewareApi) => (next) => (action) => {
  const previousRoot = middlewareApi.getState() as Record<string, unknown>;
  const previousApiState = previousRoot.tasksApi;
  const result = next(action);
  const nextRoot = middlewareApi.getState() as Record<string, unknown>;
  const nextApiState = nextRoot.tasksApi;
  const actionType = isRecord(action) && typeof action.type === 'string' ? action.type : '';

  const isCacheUpdate = actionType.startsWith('tasksApi/')
    && !actionType.includes('/config/')
    && !actionType.endsWith('/pending')
    && !actionType.endsWith('/rejected');

  if (isCacheUpdate && nextApiState !== previousApiState && typeof window !== 'undefined') {
    try {
      const snapshot: PersistedTasksCache = {
        version: CACHE_VERSION,
        savedAt: Date.now(),
        state: nextApiState,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
    }
  }

  return result;
};
