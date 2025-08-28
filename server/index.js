// server.js
// A simple Node.js and Express server for our To-Do app backend.

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = 3001; // Port for our backend server

// --- Middleware ---
// Enable Cross-Origin Resource Sharing (CORS) so our React app can talk to this server.
app.use(cors());
// Enable the express.json middleware to parse incoming JSON payloads.
app.use(express.json());

// --- In-Memory "Database" ---
// We'll store our to-do items in this array.
// In a real application, you would use a database like PostgreSQL, MongoDB, etc.
let todos = [
    { id: crypto.randomUUID(), task: 'Learn about React', completed: true },
    { id: crypto.randomUUID(), task: 'Build a simple CRUD app', completed: false },
    { id: crypto.randomUUID(), task: 'Deploy the app', completed: false },
];

// --- API Routes ---

// [READ] GET /todos
// Returns the full list of to-do items.
app.get('/todos', (req, res) => {
  console.log('GET /todos - Responding with all todos');
  res.json(todos);
});

// [CREATE] POST /todos
// Creates a new to-do item.
app.post('/todos', (req, res) => {
  // We expect the request body to have a "task" property.
  const { task } = req.body;
  if (!task) {
    return res.status(400).json({ error: 'Task content is required' });
  }

  const newTodo = {
    id: crypto.randomUUID(), // Generate a unique ID
    task: task,
    completed: false
  };

  todos.push(newTodo);
  console.log(`POST /todos - Created new todo: ${newTodo.id}`);
  // Respond with the newly created to-do item.
  res.status(201).json(newTodo);
});

// [UPDATE] PUT /todos/:id
// Updates an existing to-do item (specifically, toggles its 'completed' status).
app.put('/todos/:id', (req, res) => {
  const { id } = req.params;
  const todo = todos.find(t => t.id === id);

  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  // Toggle the completed status.
  todo.completed = !todo.completed;
  console.log(`PUT /todos/${id} - Updated todo status to ${todo.completed}`);
  // Respond with the updated to-do item.
  res.json(todo);
});

// [DELETE] DELETE /todos/:id
// Deletes a to-do item by its ID.
app.delete('/todos/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = todos.length;
  
  // Filter the array to exclude the item with the matching ID.
  todos = todos.filter(t => t.id !== id);

  if (todos.length === initialLength) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  console.log(`DELETE /todos/${id} - Deleted todo`);
  // Respond with a success status code indicating no content.
  res.status(204).send();
});


// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
