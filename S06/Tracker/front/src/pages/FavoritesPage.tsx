import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Star } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { Avatar, EmptyState, ErrorState, FavoriteStar, LoadingState, PageTitle } from '../components/common';
import { favoriteToggled } from '../features/ui/uiSlice';
import { selectFavoriteUsers, selectUsersError, selectUsersStatus } from '../features/users/usersSelectors';
import { usersRequested } from '../features/users/usersSlice';

export default function FavoritesPage() {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectFavoriteUsers);
  const status = useAppSelector(selectUsersStatus);
  const error = useAppSelector(selectUsersError);

  return (
    <>
      <PageTitle eyebrow="ВАША КОМАНДА" title="Избранное" subtitle="Участники, к профилям которых вы хотите быстро возвращаться." />
      {status === 'loading' && users.length === 0 && <LoadingState label="Загружаем избранное…" />}
      {status === 'failed' && <ErrorState message={error ?? 'Ошибка загрузки'} onRetry={() => dispatch(usersRequested())} />}
      {status === 'succeeded' && users.length === 0 && <EmptyState icon={<Star size={25} />} title="Здесь пока никого нет" description="Добавьте участника в избранное с помощью звёздочки в его карточке или профиле." />}
      <div className="user-grid">
        {users.map((user) => <article className="user-card" key={user.id}>
          <div className="user-card-top"><Avatar name={user.name} size="lg" /><FavoriteStar active onClick={() => dispatch(favoriteToggled(user.id))} /></div>
          <Link to={`/users/${user.id}`} className="user-name">{user.name}<ArrowUpRight size={16} /></Link>
          <a className="user-email" href={`mailto:${user.email}`}><Mail size={14} />{user.email}</a>
          <div className="user-card-footer"><span className="member-presence"><span className="online-dot" /> В избранном</span><Link to={`/users/${user.id}`} className="text-link">Профиль <ArrowUpRight size={14} /></Link></div>
        </article>)}
      </div>
    </>
  );
}
