import { useState } from 'react';
import { getErrorMessage } from '../api/client.js';

const EMPTY = { title: '', priority: 'medium', dueDate: '' };

export default function TaskForm({ onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Please enter a title');

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({ ...form, dueDate: form.dueDate || null });
      setForm(EMPTY);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input name="title" placeholder="What needs to be done?" value={form.title} onChange={handleChange} maxLength={120} />
      <select name="priority" value={form.priority} onChange={handleChange}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
      <button type="submit" disabled={submitting}>{submitting ? 'Adding…' : 'Add task'}</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
