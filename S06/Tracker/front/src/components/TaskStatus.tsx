import type { TaskStatus as TaskStatusType } from '../features/tasks/types';

export const STATUS_LABELS: Record<TaskStatusType, string> = {
  todo: 'К выполнению',
  doing: 'В работе',
  done: 'Готово',
};

export function TaskStatus({ status }: { status: TaskStatusType }) {
  return <span className={`status-pill status-${status}`}><span className="status-dot" />{STATUS_LABELS[status]}</span>;
}
