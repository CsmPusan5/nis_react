import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import UsersPage from './pages/UsersPage';
import UserLayout from './pages/UserLayout';
import UserOverview from './pages/UserOverview';
import UserTasksPage from './pages/UserTasksPage';
import { LoadingState } from './components/common';
import FavoritesPage from './pages/FavoritesPage';
import NotFoundPage from './pages/NotFoundPage';

// The task editor is the single route-level lazy page in this project.
const TaskDetailPage = lazy(() => import('./pages/TaskDetailPage'));

export default function App() {
  return <Routes>
    <Route element={<AppLayout />}>
      <Route index element={<Navigate to="/users" replace />} />
      <Route path="users" element={<UsersPage />} />
      <Route path="users/:userId" element={<UserLayout />}>
        <Route index element={<UserOverview />} />
        <Route path="tasks" element={<UserTasksPage />} />
      </Route>
      <Route path="tasks/:taskId" element={<Suspense fallback={<LoadingState label="Загружаем редактор задачи…" />}><TaskDetailPage /></Suspense>} />
      <Route path="favorites" element={<FavoritesPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>;
}
