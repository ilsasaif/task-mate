import { useState } from 'react';

const empty = { title: '', description: '', priority: 'Medium', dueDate: '', status: 'Pending' };

export default function TaskForm({ task, onSave, onCancel }) {
  const [form, setForm] = useState(task || empty);
  const [message, setMessage] = useState('');
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (!form.title.trim()) return setMessage('Title is required');
    if (!form.dueDate) return setMessage('Due date is required');
    setMessage('');
    const { title, description, priority, dueDate, status } = form;
    const ok = await onSave({ title, description, priority, dueDate, status });
    if (ok && !task) setForm(empty);
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>{task ? 'Edit task' : 'Add task'}</h2>
      {message && <p className="error">{message}</p>}
      <input name="title" placeholder="Title" value={form.title} onChange={change} />
      <textarea name="description" placeholder="Description" value={form.description} onChange={change} />
      <select name="priority" value={form.priority} onChange={change}>
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
      <input type="date" name="dueDate" value={form.dueDate} onChange={change} />
      <button>{task ? 'Update' : 'Add'}</button>
      {task && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
