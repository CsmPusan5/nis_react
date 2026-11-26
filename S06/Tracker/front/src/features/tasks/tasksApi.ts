import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { CreateTaskArgs, Task, TasksQueryArgs, TaskStatus, UpdateTaskArgs } from './types';
import { tasksCacheRehydrated } from './tasksCachePersistence';

const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');
const rawBaseQuery = fetchBaseQuery({ baseUrl });

function isRetryable(error: FetchBaseQueryError): boolean {
  if (typeof error.status === 'number') {
    return error.status === 429 || error.status >= 500;
  }

  return error.status === 'FETCH_ERROR' || error.status === 'TIMEOUT_ERROR';
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }

    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    };

    const timer = setTimeout(finish, ms);
    signal.addEventListener('abort', finish, { once: true });
  });
}

const baseQueryWithGetRetry: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const method = (typeof args === 'string' ? 'GET' : args.method ?? 'GET').toUpperCase();
  let result = await rawBaseQuery(args, api, extraOptions);

  if (method !== 'GET') return result;

  const maxRetries = 2;
  for (let attempt = 1; result.error && attempt <= maxRetries; attempt += 1) {
    if (!isRetryable(result.error) || api.signal.aborted) break;

    await delay(400 * attempt, api.signal);
    if (api.signal.aborted) break;

    result = await rawBaseQuery(args, api, extraOptions);
  }

  return result;
};

const listStatuses: Array<TaskStatus | undefined> = [undefined, 'todo', 'doing', 'done'];

export const tasksApi = createApi({
  reducerPath: 'tasksApi',
  baseQuery: baseQueryWithGetRetry,
  tagTypes: ['Task', 'TaskList'],
  keepUnusedDataFor: 300,
  extractRehydrationInfo(action) {
    if (tasksCacheRehydrated.match(action)) {
      return action.payload as never;
    }
  },
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], TasksQueryArgs>({
      query: ({ userId, status }) => ({
        url: '/tasks',
        params: { userId, ...(status ? { status } : {}) },
      }),
      // One list-family tag per user covers that user's all/status-filtered caches.
      providesTags: (result, _error, args) => [
        { type: 'TaskList', id: args.userId },
        ...(result ?? []).map(({ id }) => ({ type: 'Task' as const, id })),
      ],
    }),
    getTask: builder.query<Task, string>({
      query: (taskId) => `/tasks/${taskId}`,
      providesTags: (_result, _error, id) => [{ type: 'Task', id }],
    }),
    addTask: builder.mutation<Task, CreateTaskArgs>({
      query: (body) => ({ url: '/tasks', method: 'POST', body }),
      invalidatesTags: (result, _error, { userId }) => result
        ? [{ type: 'TaskList', id: userId }]
        : [],
    }),
    updateTask: builder.mutation<Task, UpdateTaskArgs>({
      query: ({ id, title, status }) => ({
        url: `/tasks/${id}`,
        method: 'PATCH',
        body: {
          ...(title !== undefined ? { title } : {}),
          ...(status !== undefined ? { status } : {}),
        },
      }),
      async onQueryStarted({ id, userId, title, status }, { dispatch, getState, queryFulfilled }) {
        const state = getState() as never;
        let previousTask = tasksApi.endpoints.getTask.select(id)(state).data;

        if (!previousTask) {
          for (const listStatus of listStatuses) {
            const args: TasksQueryArgs = {
              userId,
              ...(listStatus ? { status: listStatus } : {}),
            };
            previousTask = tasksApi.endpoints.getTasks
              .select(args)(state)
              .data?.find((task) => task.id === id);
            if (previousTask) break;
          }
        }

        if (!previousTask) {
          try {
            await queryFulfilled;
          } catch {
          }
          return;
        }

        const optimisticTask: Task = {
          ...previousTask,
          ...(title !== undefined ? { title } : {}),
          ...(status !== undefined ? { status } : {}),
        };
        const patches: Array<{ undo: () => void }> = [];

        patches.push(dispatch(tasksApi.util.updateQueryData('getTask', id, (draft) => {
          Object.assign(draft, optimisticTask);
        })));

        for (const listStatus of listStatuses) {
          const args: TasksQueryArgs = {
            userId,
            ...(listStatus ? { status: listStatus } : {}),
          };

          patches.push(dispatch(tasksApi.util.updateQueryData('getTasks', args, (draft) => {
            const index = draft.findIndex((task) => task.id === id);
            const belongsInList = listStatus === undefined || optimisticTask.status === listStatus;

            if (index >= 0 && belongsInList) {
              draft[index] = optimisticTask;
            } else if (index >= 0) {
              draft.splice(index, 1);
            } else if (belongsInList) {
              draft.push(optimisticTask);
            }
          })));
        }

        try {
          await queryFulfilled;
        } catch {
          patches.reverse().forEach((patch) => patch.undo());
          dispatch(tasksApi.util.invalidateTags([
            { type: 'Task', id },
            { type: 'TaskList', id: userId },
          ]));
        }
      },
      invalidatesTags: (result, _error, { id, userId }) => result
        ? [
          { type: 'Task', id },
          { type: 'TaskList', id: userId },
        ]
        : [],
    }),
    deleteTask: builder.mutation<void, { id: string; userId: string }>({
      query: ({ id }) => ({ url: `/tasks/${id}`, method: 'DELETE' }),
      async onQueryStarted({ id, userId }, { dispatch, queryFulfilled }) {
        const patches: Array<{ undo: () => void }> = [];

        for (const listStatus of listStatuses) {
          const args: TasksQueryArgs = {
            userId,
            ...(listStatus ? { status: listStatus } : {}),
          };
          patches.push(dispatch(tasksApi.util.updateQueryData('getTasks', args, (draft) => {
            const index = draft.findIndex((task) => task.id === id);
            if (index >= 0) draft.splice(index, 1);
          })));
        }

        try {
          await queryFulfilled;
        } catch {
          patches.reverse().forEach((patch) => patch.undo());
          dispatch(tasksApi.util.invalidateTags([
            { type: 'Task', id },
            { type: 'TaskList', id: userId },
          ]));
        }
      },
      invalidatesTags: (_result, error, { id, userId }) => error
        ? []
        : [
          { type: 'Task', id },
          { type: 'TaskList', id: userId },
        ],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetTaskQuery,
  useAddTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = tasksApi;
