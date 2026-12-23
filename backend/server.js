require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);

app.use(cors({ origin: ['http://localhost:5173', process.env.CLIENT_URL].filter(Boolean) }));
app.use(express.json());

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Pending', 'Done'];
const FIELDS = ['title', 'description', 'priority', 'dueDate', 'status'];

function isDate(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v);
  return !isNaN(d) && d.toISOString().startsWith(v);
}

// partial = true for PATCH (only sent fields are checked)
function validate(body, partial) {
  const data = {};
  for (const f of FIELDS) if (body[f] !== undefined) data[f] = body[f];

  if (!partial || 'title' in data) {
    if (typeof data.title !== 'string' || !data.title.trim()) return { error: 'Title is required' };
    data.title = data.title.trim();
  }
  if ('description' in data && typeof data.description !== 'string') return { error: 'Description must be text' };
  if ('priority' in data && !PRIORITIES.includes(data.priority)) return { error: 'Priority must be Low, Medium or High' };
  if ((!partial || 'dueDate' in data) && !isDate(data.dueDate)) return { error: 'A valid dueDate (YYYY-MM-DD) is required' };
  if ('status' in data && !STATUSES.includes(data.status)) return { error: 'Status must be Pending or Done' };
  if (partial && Object.keys(data).length === 0) return { error: 'Nothing to update' };
  return { data };
}

// try/catch for every route
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const notFound = (res) => res.status(404).json({ message: 'Task not found' });
const validId = (id) => /^\d{1,15}$/.test(id);

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.get('/api/tasks', handle(async (req, res) => {
  const { data, error } = await supabase.from('tasks').select('*').order('id', { ascending: false });
  if (error) throw error;
  res.json(data);
}));

app.get('/api/tasks/:id', handle(async (req, res) => {
  if (!validId(req.params.id)) return notFound(res);
  const { data, error } = await supabase.from('tasks').select('*').eq('id', req.params.id).maybeSingle();
  if (error) throw error;
  if (!data) return notFound(res);
  res.json(data);
}));

app.post('/api/tasks', handle(async (req, res) => {
  const { data: task, error: message } = validate(req.body || {}, false);
  if (message) return res.status(400).json({ message });
  const { data, error } = await supabase.from('tasks').insert(task).select().single();
  if (error) throw error;
  res.status(201).json(data);
}));

app.patch('/api/tasks/:id', handle(async (req, res) => {
  if (!validId(req.params.id)) return notFound(res);
  const { data: changes, error: message } = validate(req.body || {}, true);
  if (message) return res.status(400).json({ message });
  const { data, error } = await supabase.from('tasks').update(changes).eq('id', req.params.id).select().maybeSingle();
  if (error) throw error;
  if (!data) return notFound(res);
  res.json(data);
}));

app.delete('/api/tasks/:id', handle(async (req, res) => {
  if (!validId(req.params.id)) return notFound(res);
  const { data, error } = await supabase.from('tasks').delete().eq('id', req.params.id).select().maybeSingle();
  if (error) throw error;
  if (!data) return notFound(res);
  res.json({ message: 'Task deleted' });
}));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));