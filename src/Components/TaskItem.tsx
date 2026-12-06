import { useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import {
  DEFAULT_CATEGORIES,
  TASK_PRIORITIES,
} from '../Interfaces/Task';
import type {
  Task,
  TaskPriority,
  UpdateTaskInput,
} from '../Interfaces/Task';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onUpdate: (id: string, updates: UpdateTaskInput) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_BADGE_STYLES: Record<
  TaskPriority,
  { badge: string; dot: string; accent: string }
> = {
  Yüksek: {
    badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
    dot: 'bg-rose-500',
    accent: 'bg-rose-500',
  },
  Orta: {
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dot: 'bg-amber-500',
    accent: 'bg-amber-400',
  },
  Düşük: {
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dot: 'bg-emerald-500',
    accent: 'bg-emerald-500',
  },
};

function formatCreatedAt(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function TaskItem({
  task,
  onToggle,
  onUpdate,
  onDelete,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editCategory, setEditCategory] = useState(task.category);
  const [editPriority, setEditPriority] = useState<TaskPriority>(task.priority);
  const [editError, setEditError] = useState('');

  const priorityStyle = PRIORITY_BADGE_STYLES[task.priority];

  const categoryOptions = DEFAULT_CATEGORIES.includes(task.category)
    ? DEFAULT_CATEGORIES
    : [task.category, ...DEFAULT_CATEGORIES];

  const startEditing = () => {
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(task.priority);
    setEditError('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(task.priority);
    setEditError('');
    setIsEditing(false);
  };

  const handleSave = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const trimmedTitle = editTitle.trim();

    if (!trimmedTitle) {
      setEditError('Görev başlığı boş bırakılamaz.');
      return;
    }

    onUpdate(task.id, {
      title: trimmedTitle,
      category: editCategory.trim() || 'Genel',
      priority: editPriority,
    });
    setEditError('');
    setIsEditing(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      cancelEditing();
    }
  };

  if (isEditing) {
    return (
      <li className="rounded-2xl border-2 border-indigo-300 bg-white p-4 shadow-sm transition-all">
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label
              htmlFor={`edit-title-${task.id}`}
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Görev Başlığını Düzenle
            </label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              value={editTitle}
              onChange={(event) => {
                setEditTitle(event.target.value);
                if (editError) setEditError('');
              }}
              onKeyDown={handleKeyDown}
              autoFocus
              maxLength={140}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {editError && (
              <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
                {editError}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-4">
              <label
                htmlFor={`edit-category-${task.id}`}
                className="mb-1 block text-xs font-medium text-slate-600"
              >
                Kategori
              </label>
              <select
                id={`edit-category-${task.id}`}
                value={editCategory}
                onChange={(event) => setEditCategory(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <span className="mb-1 block text-xs font-medium text-slate-600">
                Öncelik
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {TASK_PRIORITIES.map((item) => {
                  const isSelected = editPriority === item;
                  const style = PRIORITY_BADGE_STYLES[item];

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setEditPriority(item)}
                      className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition-all ${
                        isSelected
                          ? style.badge
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                        aria-hidden="true"
                      />
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 sm:col-span-3">
              <button
                type="button"
                onClick={cancelEditing}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100"
              >
                İptal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-indigo-700"
              >
                Kaydet
              </button>
            </div>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`group relative overflow-hidden rounded-2xl border bg-white p-4 shadow-xs transition-all hover:shadow-sm ${
        task.completed
          ? 'border-slate-200/70 bg-slate-50/70'
          : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      <span
        className={`absolute inset-y-0 left-0 w-1 transition-opacity ${
          task.completed ? 'bg-slate-300 opacity-60' : priorityStyle.accent
        }`}
        aria-hidden="true"
      />

      <div className="flex items-start gap-3.5 pl-1.5">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.completed
              ? `"${task.title}" görevini devam ediyor olarak işaretle`
              : `"${task.title}" görevini tamamlandı olarak işaretle`
          }
          aria-pressed={task.completed}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
            task.completed
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-300 bg-white text-transparent hover:border-indigo-500'
          }`}
        >
          <svg
            className="h-3 w-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <p
            onDoubleClick={startEditing}
            title="Düzenlemek için çift tıklayın"
            className={`break-words text-sm font-medium leading-relaxed transition-colors sm:text-[15px] ${
              task.completed
                ? 'text-slate-400 line-through'
                : 'text-slate-800'
            }`}
          >
            {task.title}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${priorityStyle.badge}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${priorityStyle.dot}`}
                aria-hidden="true"
              />
              {task.priority}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <svg
                className="h-3 w-3 text-slate-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                <path d="M7 7h.01" />
              </svg>
              {task.category}
            </span>

            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <svg
                className="h-3 w-3"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              {formatCreatedAt(task.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={startEditing}
            aria-label={`"${task.title}" görevini düzenle`}
            title="Düzenle"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`"${task.title}" görevini sil`}
            title="Sil"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
          </button>
        </div>
      </div>
    </li>
  );
}
