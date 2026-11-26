import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Users as UsersIcon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { Avatar, EmptyState, ErrorState, FavoriteStar, LoadingState, PageTitle } from '../components/common';
import { favoriteToggled } from '../features/ui/uiSlice';
import { selectFavoriteUserIds, selectUsers, selectUsersError, selectUsersStatus } from '../features/users/usersSelectors';
import { usersRequested } from '../features/users/usersSlice';

export default function UsersPage() {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const status = useAppSelector(selectUsersStatus);
  const error = useAppSelector(selectUsersError);
  const favoriteIds = useAppSelector(selectFavoriteUserIds);

  return (
    <>
      <PageTitle eyebrow="КОМАНДА" title="Участники" subtitle="Люди, с которыми вы создаёте результат." />
      <div className="section-toolbar"><span className="section-count"><UsersIcon size={16} /> {users.length} участников</span><span className="muted-label">Выберите участника, чтобы открыть профиль</span></div>
      {status === 'loading' && users.length === 0 && <LoadingState label="Загружаем команду…" />}
      {status === 'failed' && <ErrorState message={error ?? 'Ошибка загрузки'} onRetry={() => dispatch(usersRequested())} />}
      {status === 'succeeded' && users.length === 0 && <EmptyState title="Команда пока пуста" description="Когда появятся участники, они будут отображаться здесь." />}
      <div className="user-grid">
        {users.map((user, index) => (
          <article className="user-card" key={user.id} style={{ animationDelay: `${index * 45}ms` }}>
            <div className="user-card-top"><Avatar name={user.name} size="lg" /><FavoriteStar active={favoriteIds.includes(user.id)} onClick={() => dispatch(favoriteToggled(user.id))} /></div>
            <Link to={`/users/${user.id}`} className="user-name">{user.name}<ArrowUpRight size={16} /></Link>
            <a className="user-email" href={`mailto:${user.email}`}><Mail size={14} />{user.email}</a>
            <div className="user-card-footer"><span className="member-presence"><span className="online-dot" /> Участник команды</span><Link to={`/users/${user.id}`} className="text-link">Профиль <ArrowUpRight size={14} /></Link></div>
          </article>
        ))}
      </div>
    </>
  );
}
