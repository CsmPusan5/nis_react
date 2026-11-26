import { useState, type FormEvent } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, ClipboardList, Pencil, Plus, RefreshCw, X } from 'lucide-react';
import type { User } from '../features/users/types';
import type { TaskStatus as TaskStatusType } from '../features/tasks/types';
import { useAddTaskMutation, useGetTasksQuery } from '../features/tasks/tasksApi';
import { getApiError, EmptyState, ErrorState, LoadingState, PageTitle } from '../components/common';
import { TaskStatus } from '../components/TaskStatus';

const FILTERS: Array<{ value: 'all' | TaskStatusType; label: string }> = [
  { value: 'all', label: 'Все задачи' },
  { value: 'todo', label: 'К выполнению' },
  { value: 'doing', label: 'В работе' },
  { value: 'done', label: 'Готово' },
];

export default function UserTasksPage() {
  const { user } = useOutletContext<{ user: User }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status');
  const status = rawStatus === 'todo' || rawStatus === 'doing' || rawStatus === 'done' ? rawStatus : undefined;
  const filterValue = status ?? 'all';
  const { data: tasks = [], isLoading, isFetching, isError, error, refetch } = useGetTasksQuery({ userId: user.id, status });
  const [addTask, addState] = useAddTaskMutation();
  const [title, setTitle] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState('');

  const countLabel = `${tasks.length} ${tasks.length === 1 ? 'задача' : tasks.length >= 2 && tasks.length <= 4 ? 'задачи' : 'задач'}`;

  function changeFilter(value: string) {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete('status');
    else next.set('status', value);
    setSearchParams(next);
  }

  async function submitTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedTitle = title.trim();
    if (!normalizedTitle) {
      setFormError('Введите название задачи.');
      return;
    }
    setFormError('');
    try {
      await addTask({ userId: user.id, title: normalizedTitle, status: 'todo' }).unwrap();
      setTitle('');
      setShowForm(false);
    } catch (requestError) {
      setFormError(getApiError(requestError));
    }
  }

  return (
    <section className="tasks-section">
      <PageTitle eyebrow="РАБОЧИЙ ПРОЦЕСС" title="Задачи" subtitle={`Все задачи, назначенные ${user.name.split(' ')[0]}.`}
        action={<button className="button button-primary" onClick={() => { setShowForm((value) => !value); setFormError(''); }}><Plus size={17} /> Новая задача</button>} />

      {showForm && <form className="create-task-form" onSubmit={submitTask}>
        <div className="form-heading"><div><strong>Новая задача</strong><span>Задача будет добавлена со статусом «К выполнению».</span></div><button type="button" className="icon-button" aria-label="Закрыть форму" onClick={() => { setShowForm(false); setFormError(''); }}><X size={18} /></button></div>
        <div className="form-row"><input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Например, подготовить отчёт…" maxLength={120} /><button className="button button-primary" type="submit" disabled={addState.isLoading}>{addState.isLoading ? 'Создаём…' : 'Создать задачу'}</button></div>
        {formError && <p className="form-error">{formError}</p>}
      </form>}

      <div className="task-toolbar">
        <div className="filter-tabs" role="group" aria-label="Фильтр задач">
          {FILTERS.map((filter) => <button key={filter.value} className={`filter-tab ${filterValue === filter.value ? 'active' : ''}`} onClick={() => changeFilter(filter.value)}>{filter.label}</button>)}
        </div>
        <div className="task-toolbar-right"><span>{countLabel}</span><button className="icon-button refresh-button" aria-label="Обновить задачи" onClick={() => void refetch()} title="Обновить"><RefreshCw size={16} className={isFetching && !isLoading ? 'spin' : ''} /></button></div>
      </div>

      {isLoading && <LoadingState label="Загружаем задачи…" />}
      {isError && <ErrorState message={getApiError(error)} onRetry={() => void refetch()} />}
      {!isLoading && !isError && tasks.length === 0 && <EmptyState icon={<ClipboardList size={25} />} title={status ? 'Нет задач с таким статусом' : 'Пока нет задач'} description={status ? 'Попробуйте выбрать другой фильтр.' : 'Добавьте первую задачу для этого участника.'} />}
      {!isLoading && !isError && tasks.length > 0 && <div className="task-list">
        {tasks.map((task) => <Link to={`/tasks/${task.id}`} className="task-row" key={task.id}>
          <span className={`task-checkbox task-checkbox-${task.status}`}>{task.status === 'done' ? '✓' : ''}</span>
          <span className={`task-title ${task.status === 'done' ? 'task-completed' : ''}`}>{task.title}</span>
          <TaskStatus status={task.status} />
          <span className="task-edit-hint"><Pencil size={13} /> Изменить</span>
          <ArrowUpRight size={16} className="task-arrow" />
        </Link>)}
      </div>}
      {isFetching && !isLoading && <div className="background-refresh"><RefreshCw size={13} className="spin" /> Обновляем список…</div>}
    </section>
  );
}
