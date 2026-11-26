import type { ReactNode } from 'react';
import { AlertCircle, LoaderCircle, RefreshCw, Star } from 'lucide-react';

export function initials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  return <span className={`avatar avatar-${size}`} aria-hidden="true">{initials(name)}</span>;
}

export function PageTitle({ eyebrow, title, subtitle, action }: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {action && <div className="heading-action">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = 'Загружаем данные…' }: { label?: string }) {
  return <div className="state-card"><LoaderCircle className="spin" size={22} /><span>{label}</span></div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state-card state-error">
      <span className="state-icon"><AlertCircle size={20} /></span>
      <div className="state-copy"><strong>Не удалось выполнить запрос</strong><span>{message}</span></div>
      {onRetry && <button className="button button-secondary button-small" onClick={onRetry}><RefreshCw size={15} /> Повторить</button>}
    </div>
  );
}

export function EmptyState({ title, description, icon }: { title: string; description: string; icon?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon">{icon}</span><strong>{title}</strong><p>{description}</p></div>;
}

export function FavoriteStar({ active, onClick, label }: { active: boolean; onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      className={`icon-button favorite-button ${active ? 'is-favorite' : ''}`}
      onClick={onClick}
      aria-label={active ? 'Убрать из избранного' : 'Добавить в избранное'}
      title={label ?? (active ? 'Убрать из избранного' : 'Добавить в избранное')}
    >
      <Star size={18} fill={active ? 'currentColor' : 'none'} />
    </button>
  );
}

export function getApiError(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    if ('data' in error) {
      const data = (error as { data?: unknown }).data;
      if (typeof data === 'object' && data !== null && 'message' in data) {
        const message = (data as { message?: unknown }).message;
        if (typeof message === 'string') return message;
      }
    }
    if ('error' in error && typeof (error as { error?: unknown }).error === 'string') {
      return (error as { error: string }).error;
    }
    if ('status' in error && (error as { status?: unknown }).status === 'FETCH_ERROR') {
      return 'API недоступен. Проверьте, запущен ли локальный сервер.';
    }
  }
  return 'Проверьте соединение с API и повторите попытку.';
}
