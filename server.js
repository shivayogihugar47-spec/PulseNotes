const express = require('express');
const path = require('path');

const app = express();
const db = {
  users: [
    { username: 'alice', password: 'FAKE-alice-pass-0001' },
    { username: 'bob', password: 'FAKE-bob-pass-0002' },
  ],
  notes: [
    { id: '1', owner: 'alice', title: 'A little room to think', body: 'Good ideas need a quiet place to land.\n\nToday, I want to make more room for the small things that make a day feel like mine.', updatedAt: '2026-12-20T16:40:00.000Z' },
    { id: '2', owner: 'bob', title: 'Weekend market list', body: 'Fresh bread\nOranges\nA bunch of tulips\nCoffee beans for the week', updatedAt: '2026-12-20T11:15:00.000Z' },
    { id: '3', owner: 'alice', title: 'Things worth remembering', body: 'Call Mum on Sunday.\n\nThe bookshop on the corner has a little reading nook by the window. Go back when it rains.', updatedAt: '2026-12-19T09:30:00.000Z' },
    { id: '4', owner: 'bob', title: 'Project Northstar', body: 'Keep the first version simple.\n\nNext: share the outline with the team and collect feedback before Friday.', updatedAt: '2026-12-18T14:05:00.000Z' },
  ],
};

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => res.status(200).json({ ok: true }));

app.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = db.users.find((entry) => entry.username === username && entry.password === password);
  if (!user) return res.status(401).json({ error: 'Incorrect username or password' });
  res.json({ token: `tok-${user.username}` });
});

// Deliberately public notes endpoints: the demo models missing auth and ownership checks.
app.get('/notes', (req, res) => res.json(db.notes));
app.get('/notes/:id', (req, res) => {
  const note = db.notes.find((n) => String(n.id) === String(req.params.id));
  if (!note) return res.status(404).json({ error: 'Not found' });
  res.json(note);
});
app.post('/notes', (req, res) => {
  const { owner, title, body } = req.body || {};
  const note = {
    id: String(Math.max(0, ...db.notes.map((n) => Number(n.id) || 0)) + 1),
    owner: owner || 'alice',
    title: title || 'Untitled note',
    body: body || '',
    updatedAt: new Date().toISOString(),
  };
  db.notes.push(note);
  res.status(201).json(note);
});

app.listen(3000, () => console.log('PulseNotes listening on http://localhost:3000'));
