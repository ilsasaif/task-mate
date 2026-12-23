import { useEffect, useState } from 'react';
import { api } from './api.js';
import Header from './components/Header.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  async function load() {
    try {
      setTasks(await api());
      setError('');
    } catch {
      setError('Could not load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function run(action) {
    try {
      setError('');
      await action();
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function save(task) {
    const ok = await run(() =>
      editing ? api(`/${editing.id}`, 'PATCH', task) : api('', 'POST', task));
    if (ok) setEditing(null);
    return ok;
  }

  const toggle = (t) =>
    run(() => api(`/${t.id}`, 'PATCH', { status: t.status === 'Done' ? 'Pending' : 'Done' }));

  function remove(t) {
    if (window.confirm(`Delete "${t.title}"?`)) {
      if (editing?.id === t.id) setEditing(null);
      run(() => api(`/${t.id}`, 'DELETE'));
    }
  }

  const shown = tasks.filter((t) =>
    (filter === 'All' || t.status === filter) &&
    t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="container">
      <Header pending={tasks.filter((t) => t.status === 'Pending').length} />
      {error && <p className="error">{error}</p>}
      <TaskForm key={editing?.id ?? 'new'} task={editing} onSave={save} onCancel={() => setEditing(null)} />
      <div className="filters">
        <input placeholder="Search by title" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          <option>Pending</option>
          <option>Done</option>
        </select>
      </div>
      {loading ? <p>Loading...</p> : <TaskList tasks={shown} onToggle={toggle} onEdit={setEditing} onDelete={remove} />}
    </div>
  );
}
