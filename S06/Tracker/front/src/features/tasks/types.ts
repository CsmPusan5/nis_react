export type TaskStatus = 'todo' | 'doing' | 'done';

export interface Task {
  id: string;
  userId: string;
  title: string;
  status: TaskStatus;
}

export interface TasksQueryArgs {
  userId: string;
  status?: TaskStatus;
}

export interface CreateTaskArgs {
  userId: string;
  title: string;
  status: TaskStatus;
}

export interface UpdateTaskArgs {
  id: string;
  userId: string;
  title?: string;
  status?: TaskStatus;
}
