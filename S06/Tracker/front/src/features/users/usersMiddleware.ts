import { nanoid, type Middleware } from '@reduxjs/toolkit';
import { usersFailed, usersLoaded, usersLoading, usersRequested } from './usersSlice';
import type { User } from './types';

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Record<string, unknown>;
  return typeof user.id === 'string'
    && typeof user.name === 'string'
    && typeof user.email === 'string';
}

function getErrorMessage(body: unknown, fallback: string) {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }
  return fallback;
}

export const usersApiMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  if (usersRequested.match(action)) {
    const state = store.getState() as { users: { status: string } };
    if (state.users.status === 'loading' || state.users.status === 'succeeded') return result;

    const requestId = nanoid();
    store.dispatch(usersLoading(requestId));

    void (async () => {
      try {
        const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');
        const response = await fetch(`${apiBaseUrl}/users`);
        const body: unknown = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(getErrorMessage(body, `Не удалось загрузить участников (${response.status})`));
        }
        if (!Array.isArray(body) || !body.every(isUser)) {
          throw new Error('Сервер вернул некорректный список участников');
        }
        store.dispatch(usersLoaded({ items: body, requestId }));
      } catch (error) {
        store.dispatch(usersFailed({
          error: error instanceof Error ? error.message : 'Не удалось загрузить участников',
          requestId,
        }));
      }
    })();
  }

  return result;
};
