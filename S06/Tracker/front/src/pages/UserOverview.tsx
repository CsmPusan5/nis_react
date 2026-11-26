import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Mail, Star } from 'lucide-react';
import { useAppSelector } from '../app/hooks';
import { Avatar } from '../components/common';
import type { User } from '../features/users/types';
import { selectFavoriteUserIds } from '../features/users/usersSelectors';

export default function UserOverview() {
  const { user } = useOutletContext<{ user: User }>();
  const favorites = useAppSelector(selectFavoriteUserIds);
  const isFavorite = favorites.includes(user.id);

  return (
    <div className="overview-grid">
      <section className="content-card overview-card">
        <div className="card-heading"><div><span className="eyebrow">ОБ УЧАСТНИКЕ</span><h2>Информация</h2></div><Avatar name={user.name} /></div>
        <div className="info-row"><span className="info-icon"><Mail size={17} /></span><div><small>Рабочая почта</small><a href={`mailto:${user.email}`}>{user.email}</a></div></div>
        <div className="info-row"><span className="info-icon"><Star size={17} /></span><div><small>Избранное</small><strong>{isFavorite ? 'В вашем избранном' : 'Не добавлен в избранное'}</strong></div></div>
      </section>
      <section className="content-card overview-action-card"><div className="action-card-icon"><ClipboardCheck size={21} /></div><span className="eyebrow">РАБОЧИЙ ПРОЦЕСС</span><h2>Задачи участника</h2><p>Посмотрите текущие задачи, отфильтруйте их по статусу или добавьте новую.</p><Link className="button button-primary" to={`/users/${user.id}/tasks`}>Открыть задачи <ArrowRight size={16} /></Link></section>
    </div>
  );
}
