export type TaskPriority = 'Düşük' | 'Orta' | 'Yüksek';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export interface Task {
  id: string;
  title: string;
  category: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
}

export interface NewTaskInput {
  title: string;
  category: string;
  priority: TaskPriority;
}

export interface UpdateTaskInput {
  title: string;
  category: string;
  priority: TaskPriority;
}

export const TASK_PRIORITIES: readonly TaskPriority[] = [
  'Düşük',
  'Orta',
  'Yüksek',
] as const;

export const DEFAULT_CATEGORIES: readonly string[] = [
  'İş',
  'Kişisel',
  'Eğitim',
  'Alışveriş',
  'Sağlık',
  'Finans',
  'Genel',
] as const;
