import React, { useState, useEffect } from 'react';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toDateTimeLocalValue } from '../utils/formatDate';

const SUGGESTED_CATEGORIES = ['Work', 'Personal', 'Design', 'Engineering', 'Marketing', 'General'];

const TaskForm = ({ initialData = null, onSubmit, submitting = false, submitLabel = 'Save task' }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'Medium',
    status: 'Pending',
    category: 'General',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        dueDate: toDateTimeLocalValue(initialData.dueDate),
        priority: initialData.priority || 'Medium',
        status: initialData.status || 'Pending',
        category: initialData.category || 'General',
      });
    } else {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      tomorrow.setHours(17, 0, 0, 0);
      setForm((prev) => ({
        ...prev,
        dueDate: toDateTimeLocalValue(tomorrow.toISOString()),
      }));
    }
  }, [initialData]);

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim() || form.title.trim().length < 2) {
      nextErrors.title = 'Task title must be at least 2 characters';
    }
    if (!form.dueDate || Number.isNaN(new Date(form.dueDate).getTime())) {
      nextErrors.dueDate = 'Select a valid due date and time';
    }
    if (!form.category.trim()) {
      nextErrors.category = 'Category is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      dueDate: new Date(form.dueDate).toISOString(),
    });
  };

  const inputClass =
    'w-full px-3 py-2 rounded-lg bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] text-[14px] text-[#171717] dark:text-[#ededed] placeholder-[#737373] dark:placeholder-[#85858b] focus:outline-none focus:ring-2 focus:ring-[#01949a]/30 dark:focus:ring-[#dbe8d8]/30';

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-white dark:bg-[#19191b] p-6 border border-black/[0.08] dark:border-white/[0.08] shadow-card dark:shadow-none space-y-5"
    >
      <div>
        <label
          htmlFor="task-title"
          className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
        >
          Title <span className="text-[#dc2626] dark:text-[#e5484d]">*</span>
        </label>
        <input
          id="task-title"
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Finalize Q4 roadmap review"
          className={inputClass}
        />
        {errors.title && (
          <p className="mt-1.5 text-[12px] text-[#dc2626] dark:text-[#e5484d]">{errors.title}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="task-description"
          className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
        >
          Description
        </label>
        <textarea
          id="task-description"
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Notes, scope, or links"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="task-dueDate"
            className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
          >
            Due date <span className="text-[#dc2626] dark:text-[#e5484d]">*</span>
          </label>
          <input
            id="task-dueDate"
            type="datetime-local"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className={`${inputClass} font-mono`}
          />
          {errors.dueDate && (
            <p className="mt-1.5 text-[12px] text-[#dc2626] dark:text-[#e5484d]">{errors.dueDate}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-category"
            className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
          >
            Category <span className="text-[#dc2626] dark:text-[#e5484d]">*</span>
          </label>
          <input
            id="task-category"
            type="text"
            list="category-suggestions"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            placeholder="Engineering"
            className={inputClass}
          />
          <datalist id="category-suggestions">
            {SUGGESTED_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
          {errors.category && (
            <p className="mt-1.5 text-[12px] text-[#dc2626] dark:text-[#e5484d]">
              {errors.category}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="task-priority"
            className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
          >
            Priority
          </label>
          <select
            id="task-priority"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            className={inputClass}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="task-status"
            className="block text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] mb-1.5"
          >
            Status
          </label>
          <select
            id="task-status"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className={inputClass}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/[0.08] dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-9 px-4 rounded-lg text-[13px] font-medium text-[#525252] dark:text-[#a1a1a6] bg-[#f4f4f5] dark:bg-[#232325] border border-black/[0.08] dark:border-white/[0.08] hover:text-[#171717] dark:hover:text-[#ededed] inline-flex items-center gap-2 transition-colors duration-150"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          Back
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="h-9 px-4 rounded-lg bg-[#01949a] hover:bg-[#017a7f] dark:bg-[#dbe8d8] dark:hover:bg-[#cde0c9] text-white dark:text-[#0c2729] text-[13px] font-medium disabled:opacity-60 inline-flex items-center gap-2 transition-colors duration-150 active:scale-[0.98]"
        >
          <Save className="w-4 h-4" strokeWidth={1.5} />
          {submitting ? 'Saving' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
