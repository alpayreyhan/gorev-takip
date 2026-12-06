import { useEffect, useMemo, useState } from 'react';
import { StatsSummary } from '../Components/StatsSummary';
import { TaskFilterBar } from '../Components/TaskFilterBar';
import { TaskForm } from '../Components/TaskForm';
import { TaskItem } from '../Components/TaskItem';
import { TASK_PRIORITIES } from '../Interfaces/Task';
import type {
  NewTaskInput,
  Task,
  TaskPriority,
  TaskStatusFilter,
  UpdateTaskInput,
} from '../Interfaces/Task';

const STORAGE_KEY = 'gorev_takip_panel_tasks_v1';

function isValidPriority(value: unknown): value is TaskPriority {
  return (
    typeof value === 'string' &&
    (TASK_PRIORITIES as readonly string[]).includes(value)
  );
}

function isValidTask(item: unknown): item is Task {
  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.category === 'string' &&
    isValidPriority(candidate.priority) &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.createdAt === 'string'
  );
}

function loadTasksFromStorage(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createSampleTasks(): Task[] {
  const now = Date.now();
  return [
    {
      id: createTaskId(),
      title: 'Haftalık sprint planlama toplantısı notlarını hazırla',
      category: 'İş',
      priority: 'Yüksek',
      completed: false,
      createdAt: new Date(now - 1000 * 60 * 45).toISOString(),
    },
    {
      id: createTaskId(),
      title: 'TypeScript ve React 19 yeniliklerini incele',
      category: 'Eğitim',
      priority: 'Orta',
      completed: false,
      createdAt: new Date(now - 1000 * 60 * 120).toISOString(),
    },
    {
      id: createTaskId(),
      title: 'Akşam yürüyüşü ve esneme egzersizi yap',
      category: 'Sağlık',
      priority: 'Düşük',
      completed: true,
      createdAt: new Date(now - 1000 * 60 * 300).toISOString(),
    },
  ];
}

export function HomePage() {
  const [tasks, setTasks] = useState<Task[]>(loadTasksFromStorage);
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>(
    'all',
  );
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Depolama kotası dolduğunda veya kısıtlandığında uygulamanın çalışmasını koru
    }
  }, [tasks]);

  const todayFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat('tr-TR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    [],
  );

  const counts = useMemo(() => {
    const completed = tasks.filter((task) => task.completed).length;
    return {
      all: tasks.length,
      active: tasks.length - completed,
      completed,
    };
  }, [tasks]);

  const availableCategories = useMemo(() => {
    const unique = new Set<string>(tasks.map((task) => task.category));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'tr-TR'));
  }, [tasks]);

  const effectiveCategoryFilter =
    categoryFilter !== 'all' && !availableCategories.includes(categoryFilter)
      ? 'all'
      : categoryFilter;

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

    return tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }
      if (
        effectiveCategoryFilter !== 'all' &&
        task.category !== effectiveCategoryFilter
      ) {
        return false;
      }
      if (normalizedQuery) {
        const matchesTitle = task.title
          .toLocaleLowerCase('tr-TR')
          .includes(normalizedQuery);
        const matchesCategory = task.category
          .toLocaleLowerCase('tr-TR')
          .includes(normalizedQuery);
        if (!matchesTitle && !matchesCategory) return false;
      }
      return true;
    });
  }, [
    tasks,
    statusFilter,
    priorityFilter,
    effectiveCategoryFilter,
    searchQuery,
  ]);

  const hasActiveFilters =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    effectiveCategoryFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const handleAddTask = (input: NewTaskInput) => {
    const newTask: Task = {
      id: createTaskId(),
      title: input.title,
      category: input.category,
      priority: input.priority,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((previous) => [newTask, ...previous]);
  };

  const handleToggleTask = (id: string) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const handleUpdateTask = (id: string, updates: UpdateTaskInput) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              title: updates.title,
              category: updates.category,
              priority: updates.priority,
            }
          : task,
      ),
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((previous) => previous.filter((task) => task.id !== id));
  };

  const handleClearCompleted = () => {
    setTasks((previous) => previous.filter((task) => !task.completed));
  };

  const handleResetFilters = () => {
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  };

  const handleLoadSamples = () => {
    setTasks(createSampleTasks());
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-indigo-50/70 via-slate-50 to-slate-100/70">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Görev Takip Paneli
              </h1>
              <p className="mt-0.5 text-sm text-slate-500">
                Görevlerinizi organize edin, önceliklendirin ve ilerlemenizi takip
                edin.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2 text-xs font-medium text-slate-600 shadow-2xs sm:self-auto">
            <svg
              className="h-4 w-4 text-indigo-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4" />
              <path d="M8 2v4" />
              <path d="M3 10h18" />
            </svg>
            <span className="capitalize">{todayFormatted}</span>
          </div>
        </header>

        <main className="space-y-5 sm:space-y-6">
          <StatsSummary
            totalCount={counts.all}
            activeCount={counts.active}
            completedCount={counts.completed}
          />

          <TaskForm onAddTask={handleAddTask} />

          <TaskFilterBar
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
            categoryFilter={effectiveCategoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            categories={availableCategories}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            counts={counts}
            onClearCompleted={handleClearCompleted}
          />

          <section aria-label="Görev listesi">
            {filteredTasks.length > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    Görevler ({filteredTasks.length})
                  </h2>
                  <span className="text-xs text-slate-400">
                    Düzenlemek için kalem simgesine veya başlığa çift tıklayın
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {filteredTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={handleToggleTask}
                      onUpdate={handleUpdateTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-6 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                  <svg
                    className="h-7 w-7"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                    <rect x="9" y="3" width="6" height="4" rx="1" />
                    <path d="m9 14 2 2 4-4" />
                  </svg>
                </div>

                {tasks.length === 0 ? (
                  <>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      Henüz görev eklenmedi
                    </h3>
                    <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                      Yukarıdaki formu kullanarak ilk görevinizi oluşturabilir
                      veya örnek görevlerle paneli hemen deneyebilirsiniz.
                    </p>
                    <button
                      type="button"
                      onClick={handleLoadSamples}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                    >
                      Örnek Görevler Yükle
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      Aradığınız kriterlere uygun görev bulunamadı
                    </h3>
                    <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                      Filtrelerinizi değiştirerek veya temizleyerek diğer
                      görevlerinizi görüntüleyebilirsiniz.
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                      >
                        Filtreleri Sıfırla
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        </main>

        <footer className="mt-10 text-center text-xs text-slate-400">
          Verileriniz tarayıcınızın yerel depolama alanında (localStorage)
          otomatik olarak saklanır.
        </footer>
      </div>
    </div>
  );
}
