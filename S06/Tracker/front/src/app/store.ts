import { configureStore } from '@reduxjs/toolkit';
import usersReducer from '../features/users/usersSlice';
import uiReducer, { favoritesPersistenceMiddleware } from '../features/ui/uiSlice';
import { usersApiMiddleware } from '../features/users/usersMiddleware';
import { tasksApi } from '../features/tasks/tasksApi';
import {
  readPersistedTasksCache,
  tasksCachePersistenceMiddleware,
  tasksCacheRehydrated,
} from '../features/tasks/tasksCachePersistence';

export const store = configureStore({
  reducer: {
    users: usersReducer,
    ui: uiReducer,
    [tasksApi.reducerPath]: tasksApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      usersApiMiddleware,
      favoritesPersistenceMiddleware,
      tasksApi.middleware,
      tasksCachePersistenceMiddleware,
    ),
});

const persistedTasksCache = readPersistedTasksCache();
if (persistedTasksCache) {
  store.dispatch(tasksCacheRehydrated(persistedTasksCache));
}

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
