import { NavLink, Outlet, useParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList, Mail, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { Avatar, ErrorState, FavoriteStar, LoadingState } from '../components/common';
import { favoriteToggled } from '../features/ui/uiSlice';
import { selectFavoriteUserIds, selectUserById, selectUsersError, selectUsersStatus } from '../features/users/usersSelectors';
import { usersRequested } from '../features/users/usersSlice';
import NotFoundPage from './NotFoundPage';

export default function UserLayout() {
  const { userId = '' } = useParams();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => selectUserById(state, userId));
  const status = useAppSelector(selectUsersStatus);
  const error = useAppSelector(selectUsersError);
  const favoriteIds = useAppSelector(selectFavoriteUserIds);

  if (status === 'idle' || (status === 'loading' && !user)) return <LoadingState label="Загружаем профиль…" />;
  if (status === 'failed' && !user) return <ErrorState message={error ?? 'Не удалось загрузить участника'} onRetry={() => dispatch(usersRequested())} />;
  if (!user) return <NotFoundPage embedded title="Участник не найден" description="Такого участника нет в команде." />;

  const isFavorite = favoriteIds.includes(user.id);
  return (
    <>
      <Link to="/users" className="back-link"><ArrowLeft size={15} /> Все участники</Link>
      <section className="profile-header">
        <Avatar name={user.name} size="lg" />
        <div className="profile-main"><div className="eyebrow">ПРОФИЛЬ УЧАСТНИКА</div><h1>{user.name}</h1><a href={`mailto:${user.email}`} className="profile-email"><Mail size={15} />{user.email}</a></div>
        <FavoriteStar active={isFavorite} onClick={() => dispatch(favoriteToggled(user.id))} label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'} />
      </section>
      <div className="profile-tabs">
        <NavLink end to={`/users/${user.id}`} className={({ isActive }) => `profile-tab ${isActive ? 'active' : ''}`}><UserRound size={16} /> Обзор</NavLink>
        <NavLink to={`/users/${user.id}/tasks`} className={({ isActive }) => `profile-tab ${isActive ? 'active' : ''}`}><ClipboardList size={16} /> Задачи</NavLink>
      </div>
      <Outlet context={{ user }} />
    </>
  );
}
