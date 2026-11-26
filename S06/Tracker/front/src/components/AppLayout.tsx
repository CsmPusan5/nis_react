import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { CheckSquare, Users, Star, Layers3 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { usersRequested } from '../features/users/usersSlice';
import { selectFavoriteCount, selectUsers, selectUsersStatus } from '../features/users/usersSelectors';

export default function AppLayout() {
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const usersStatus = useAppSelector(selectUsersStatus);
  const favoriteCount = useAppSelector(selectFavoriteCount);

  useEffect(() => {
    if (usersStatus === 'idle') {
      dispatch(usersRequested());
    }
  }, [dispatch, usersStatus]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/users" className="brand">
          <span className="brand-mark"><Layers3 size={19} /></span>
          <span>team<span className="brand-accent">space</span><small>WORK MANAGEMENT</small></span>
        </NavLink>
        <div className="sidebar-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="main-nav">
          <NavLink to="/users" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Users size={18} /><span>Участники</span><span className="nav-count">{users.length}</span>
          </NavLink>
          <NavLink to="/favorites" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Star size={18} /><span>Избранное</span>{favoriteCount > 0 && <span className="nav-count">{favoriteCount}</span>}
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-card"><span className="workspace-dot" /><div><strong>Product team</strong><small>Личное пространство</small></div></div>
          <div className="sidebar-version"><CheckSquare size={14} /> Teamspace · учебный проект</div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><span>Пространство</span><span className="breadcrumb-separator">/</span><strong>Команда</strong></div>
          <div className="topbar-right"><span className="online-dot" /> API workspace</div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}
