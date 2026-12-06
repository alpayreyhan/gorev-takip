import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  DEFAULT_CATEGORIES,
  TASK_PRIORITIES,
} from '../Interfaces/Task';
import type { NewTaskInput, TaskPriority } from '../Interfaces/Task';

interface TaskFormProps {
  onAddTask: (input: NewTaskInput) => void;
}

const CUSTOM_CATEGORY_VALUE = '__custom__';

const PRIORITY_BUTTON_STYLES: Record<
  TaskPriority,
  { active: string; dot: string }
> = {
  Düşük: {
    active: 'border-emerald-300 bg-emerald-50 text-emerald-800 shadow-2xs',
    dot: 'bg-emerald-500',
  },
  Orta: {
    active: 'border-amber-300 bg-amber-50 text-amber-800 shadow-2xs',
    dot: 'bg-amber-500',
  },
  Yüksek: {
    active: 'border-rose-300 bg-rose-50 text-rose-800 shadow-2xs',
    dot: 'bg-rose-500',
  },
};

export function TaskForm({ onAddTask }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('İş');
  const [customCategory, setCustomCategory] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('Orta');
  const [error, setError] = useState('');

  const isCustomCategory = selectedCategory === CUSTOM_CATEGORY_VALUE;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Lütfen bir görev başlığı girin.');
      return;
    }

    const resolvedCategory = isCustomCategory
      ? customCategory.trim() || 'Genel'
      : selectedCategory;

    onAddTask({
      title: trimmedTitle,
      category: resolvedCategory,
      priority,
    });

    setTitle('');
    setCustomCategory('');
    setError('');
  };

  return (
    <section
      aria-label="Yeni görev ekle"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
        </span>
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Yeni Görev Oluştur
          </h2>
          <p className="text-xs text-slate-500">
            Başlık, kategori ve öncelik seçerek listenize ekleyin.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="task-title"
            className="mb-1.5 block text-xs font-medium text-slate-700"
          >
            Görev Başlığı
          </label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (error) setError('');
            }}
            placeholder="Örn: Haftalık proje sunumunu hazırla..."
            maxLength={140}
            className={`w-full rounded-xl border bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 ${
              error
                ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
                : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
          />
          {error && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className={isCustomCategory ? 'md:col-span-3' : 'md:col-span-4'}>
            <label
              htmlFor="task-category"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Kategori
            </label>
            <select
              id="task-category"
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {DEFAULT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
              <option value={CUSTOM_CATEGORY_VALUE}>+ Özel Kategori</option>
            </select>
          </div>

          {isCustomCategory && (
            <div className="md:col-span-3">
              <label
                htmlFor="task-custom-category"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Özel Kategori Adı
              </label>
              <input
                id="task-custom-category"
                type="text"
                value={customCategory}
                onChange={(event) => setCustomCategory(event.target.value)}
                placeholder="Örn: Tasarım"
                maxLength={32}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          )}

          <div className={isCustomCategory ? 'md:col-span-4' : 'md:col-span-5'}>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Öncelik Seviyesi
            </span>
            <div
              className="grid grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="Öncelik seçimi"
            >
              {TASK_PRIORITIES.map((item) => {
                const isSelected = priority === item;
                const styles = PRIORITY_BUTTON_STYLES[item];

                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setPriority(item)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? styles.active
                        : 'border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-slate-100/80'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${styles.dot}`}
                      aria-hidden="true"
                    />
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={isCustomCategory ? 'md:col-span-2' : 'md:col-span-3'}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:scale-[0.99]"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
              Görev Ekle
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
