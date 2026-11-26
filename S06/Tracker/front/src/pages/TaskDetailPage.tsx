import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, RefreshCw, Save, Trash2 } from 'lucide-react';
import { getApiError, ErrorState, LoadingState } from '../components/common';
import { TaskStatus } from '../components/TaskStatus';
import { useDeleteTaskMutation, useGetTaskQuery, useUpdateTaskMutation } from '../features/tasks/tasksApi';
import type { TaskStatus as TaskStatusType } from '../features/tasks/types';
import NotFoundPage from './NotFoundPage';

const STATUS_OPTIONS: Array<{ value: TaskStatusType; label: string }> = [
  { value: 'todo', label: 'К выполнению' },
  { value: 'doing', label: 'В работе' },
  { value: 'done', label: 'Готово' },
];

export default function TaskDetailPage() {
  const { taskId = '' } = useParams();
  const navigate = useNavigate();
  const { currentData: task, isLoading, isFetching, isError, error, refetch } = useGetTaskQuery(taskId);
  const [updateTask, updateState] = useUpdateTaskMutation();
  const [deleteTask, deleteState] = useDeleteTaskMutation();
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState<TaskStatusType>('todo');
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);
  const [initializedTaskId, setInitializedTaskId] = useState<string | null>(null);

  useEffect(() => {
    if (task && initializedTaskId !== task.id) {
      setTitle(task.title);
      setStatus(task.status);
      setSaveError('');
      setInitializedTaskId(task.id);
    }
  }, [task, initializedTaskId]);

  if (isLoading || (isFetching && !task)) return <LoadingState label="Загружаем задачу…" />;
  if (isError) {
    if (typeof error === 'object' && error !== null && 'status' in error && error.status === 404) {
      return <NotFoundPage title="Задача не найдена" description="Возможно, её уже удалили или ссылка некорректна." />;
    }
    return <ErrorState message={getApiError(error)} onRetry={() => void refetch()} />;
  }
  if (!task) return <NotFoundPage title="Задача не найдена" description="Возможно, её уже удалили или ссылка некорректна." />;

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedTitle = title.trim();
    if (!normalizedTitle) {
      setSaveError('Название задачи не может быть пустым.');
      setSaved(false);
      return;
    }
    setSaveError('');
    setSaved(false);
    try {
      const updated = await updateTask({ id: task.id, userId: task.userId, title: normalizedTitle, status }).unwrap();
      setTitle(updated.title);
      setStatus(updated.status);
      setSaved(true);
    } catch (requestError) {
      setSaveError(getApiError(requestError));
    }
  }

  async function handleDelete() {
    if (!window.confirm('Удалить эту задачу? Действие нельзя отменить.')) return;
    try {
      await deleteTask({ id: task.id, userId: task.userId }).unwrap();
      navigate(`/users/${task.userId}/tasks`, { replace: true });
    } catch (requestError) {
      setSaveError(getApiError(requestError));
    }
  }

  return (
    <>
      <Link to={`/users/${task.userId}/tasks`} className="back-link"><ArrowLeft size={15} /> К задачам участника</Link>
      <div className="task-detail-heading"><div><div className="eyebrow">ЗАДАЧА #{task.id}</div><h1>Редактирование задачи</h1><p className="page-subtitle">Изменения сохраняются на сервере.</p></div><TaskStatus status={task.status} /></div>
      <form className="content-card task-edit-card" onSubmit={handleSave}>
        <div className="field-group"><label htmlFor="task-title">Название задачи</label><input id="task-title" value={title} onChange={(event) => { setTitle(event.target.value); setSaved(false); }} maxLength={120} placeholder="Введите название задачи" /></div>
        <div className="field-group"><label htmlFor="task-status">Статус</label><select id="task-status" value={status} onChange={(event) => { setStatus(event.target.value as TaskStatusType); setSaved(false); }}>{STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
        {saveError && <div className="inline-error">{saveError}</div>}
        {saved && <div className="inline-success"><Check size={16} /> Изменения сохранены</div>}
        <div className="form-actions"><button type="button" className="button button-danger-ghost" onClick={() => void handleDelete()} disabled={deleteState.isLoading}><Trash2 size={16} /> {deleteState.isLoading ? 'Удаляем…' : 'Удалить задачу'}</button><button type="submit" className="button button-primary" disabled={updateState.isLoading || deleteState.isLoading}><Save size={16} /> {updateState.isLoading ? 'Сохраняем…' : 'Сохранить изменения'}</button></div>
        {isFetching && <div className="background-refresh"><RefreshCw size={13} className="spin" /> Синхронизируем данные…</div>}
      </form>
    </>
  );
}
