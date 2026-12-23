export default function TaskList({ tasks, onToggle, onEdit, onDelete }) {
  if (tasks.length === 0) return <p>No tasks found.</p>;
  return (
    <div className="grid">
      {tasks.map((t) => (
        <div key={t.id} className={t.status === 'Done' ? 'card done' : 'card'}>
          <h3>{t.title}</h3>
          <p>{t.description}</p>
          <p>{t.priority} priority | Due {t.dueDate} | {t.status}</p>
          <button onClick={() => onToggle(t)}>{t.status === 'Done' ? 'Mark Pending' : 'Mark Done'}</button>
          <button onClick={() => onEdit(t)}>Edit</button>
          <button className="danger" onClick={() => onDelete(t)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
