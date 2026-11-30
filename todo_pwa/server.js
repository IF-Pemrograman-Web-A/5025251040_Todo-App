
const express = require('express');
const cors = require('cors'); 
const app = express();
const PORT = 3000;

app.use(cors()); 
app.use(express.json());

// Dijalankan otomatis untuk setiap route yang punya parameter :id
app.param('id', (req, res, next, value) => {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    return res
      .status(400)
      .json({ message: 'Parameter id harus berupa bilangan bulat positif' });
  }

  next();
});

// Data store sementara (pengganti database)
let todos = [
  { id: 1, title: 'Belajar HTML', completed: true },
  { id: 2, title: 'Belajar CSS', completed: true },
  { id: 3, title: 'Belajar REST API', completed: false },
];
let nextId = 4; // penghitung id untuk todo baru

app.get('/', (req, res) => {
  res.send('Todo API sedang berjalan!');
});


app.get('/todos', (req, res) => {
  res.status(200).json(todos);
});


app.get('/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return res.status(404).json({ message: 'Todo tidak ditemukan' });
  }

  res.status(200).json(todo);
});


app.post('/todos', (req, res) => {
  const { title } = req.body ?? {};

  
  if (typeof title !== 'string' || title.trim() === '') {
    return res
      .status(400)
      .json({ message: 'Field title wajib diisi dan berupa teks' });
  }

  const newTodo = { id: nextId++, title: title.trim(), completed: false };
  todos.push(newTodo);

  res.status(201).json(newTodo);
});

// PATCH /todos/:id -> ubah sebagian data todo
app.patch('/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return res.status(404).json({ message: 'Todo tidak ditemukan' });
  }

  const { title, completed } = req.body ?? {};

  // Minimal satu field harus dikirim
  if (title === undefined && completed === undefined) {
    return res
      .status(400)
      .json({ message: 'Kirim minimal satu field: title atau completed' });
  }

  // Validasi dulu SEMUA field sebelum mengubah apa pun
  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res
      .status(400)
      .json({ message: 'Field title harus berupa teks tidak kosong' });
  }
  if (completed !== undefined && typeof completed !== 'boolean') {
    return res
      .status(400)
      .json({ message: 'Field completed harus berupa true atau false' });
  }

  // Semua valid -> baru terapkan perubahan
  if (title !== undefined) todo.title = title.trim();
  if (completed !== undefined) todo.completed = completed;

  res.status(200).json(todo);
});

// DELETE /todos/:id -> hapus todo
app.delete('/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = todos.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Todo tidak ditemukan' });
  }

  todos.splice(index, 1);

  res.status(204).send();
});

// Endpoint yang tidak terdaftar -> 404
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

// Error handler global (harus punya 4 parameter)
app.use((err, req, res, next) => {
  // Body JSON rusak
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON tidak valid' });
  }

  // Error tak terduga
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server' });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});