// App.jsx
import React, { useState, useEffect } from 'react';

// The base URL for our backend API
const API_BASE_URL = 'http://localhost:3001';

function App() {
  // State to hold the list of todos
  const [todos, setTodos] = useState([]);
  // State for the new todo input field
  const [newTodo, setNewTodo] = useState('');
  // State to manage loading status
  const [isLoading, setIsLoading] = useState(true);
  // State to manage error messages
  const [error, setError] = useState(null);

  // --- Style Objects ---
  // We define styles as JavaScript objects for inline styling.
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      minHeight: '100vh', // Ensure container takes full viewport height
      padding: '20px',
      backgroundColor: '#f9f9f9',
    },
    contentWrapper: {
      width: '100%',
      maxWidth: '600px',
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    },
    header: {
      fontSize: '2.5rem',
      color: '#333',
      textAlign: 'center',
      marginBottom: '20px',
    },
    form: {
      display: 'flex',
      marginBottom: '20px',
    },
    input: {
      flexGrow: 1,
      padding: '12px 15px',
      fontSize: '1rem',
      border: '2px solid #ddd',
      borderRadius: '8px 0 0 8px',
      outline: 'none',
      transition: 'border-color 0.3s',
    },
    button: {
      padding: '12px 20px',
      fontSize: '1rem',
      border: 'none',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      borderRadius: '0 8px 8px 0',
      transition: 'background-color 0.3s',
    },
    list: {
      listStyleType: 'none',
      padding: 0,
    },
    listItem: {
      display: 'flex',
      alignItems: 'center',
      padding: '15px',
      borderBottom: '1px solid #eee',
      transition: 'background-color 0.2s',
    },
    taskText: {
      flexGrow: 1,
      marginLeft: '15px',
      cursor: 'pointer',
    },
    completedTask: {
      textDecoration: 'line-through',
      color: '#999',
    },
    deleteButton: {
      border: 'none',
      backgroundColor: 'transparent',
      color: '#ff4d4d',
      fontSize: '1.2rem',
      cursor: 'pointer',
      opacity: 0.5,
      transition: 'opacity 0.3s',
    },
    message: {
      textAlign: 'center',
      color: '#888',
      marginTop: '20px',
    }
  };

  // --- Data Fetching (READ) ---
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/todos`);
        if (!response.ok) {
          throw new Error('Could not fetch todos');
        }
        const data = await response.json();
        setTodos(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTodos();
  }, []); // Empty dependency array means this runs once on mount

  // --- Event Handlers ---

  // Handle adding a new todo (CREATE)
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return; // Don't add empty todos

    try {
      const response = await fetch(`${API_BASE_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: newTodo }),
      });
      if (!response.ok) {
        throw new Error('Failed to add todo');
      }
      const addedTodo = await response.json();
      setTodos([...todos, addedTodo]);
      setNewTodo(''); // Clear the input field
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle toggling todo completion (UPDATE)
  const handleToggleTodo = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error('Failed to update todo');
      }
      const updatedTodo = await response.json();
      setTodos(todos.map(todo => (todo.id === id ? updatedTodo : todo)));
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle deleting a todo (DELETE)
  const handleDeleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Failed to delete todo');
      }
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.contentWrapper}>
        <h1 style={styles.header}>Todo List</h1>
        <form onSubmit={handleAddTodo} style={styles.form}>
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new task..."
            style={styles.input}
            onFocus={(e) => e.target.style.borderColor = '#007bff'}
            onBlur={(e) => e.target.style.borderColor = '#ddd'}
          />
          <button type="submit" style={styles.button}>Add</button>
        </form>

        {isLoading && <p style={styles.message}>Loading...</p>}
        {error && <p style={{...styles.message, color: 'red'}}>{error}</p>}

        {!isLoading && !error && (
          <ul style={styles.list}>
            {todos.map(todo => (
              <li 
                key={todo.id} 
                style={styles.listItem}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
              >
                <input 
                  type="checkbox" 
                  checked={todo.completed} 
                  onChange={() => handleToggleTodo(todo.id)}
                  style={{ transform: 'scale(1.3)', cursor: 'pointer' }}
                />
                <span 
                  style={{
                    ...styles.taskText,
                    ...(todo.completed ? styles.completedTask : {})
                  }}
                  onClick={() => handleToggleTodo(todo.id)}
                >
                  {todo.task}
                </span>
                <button 
                  onClick={() => handleDeleteTodo(todo.id)}
                  style={styles.deleteButton}
                  onMouseEnter={(e) => e.target.style.opacity = 1}
                  onMouseLeave={(e) => e.target.style.opacity = 0.5}
                >
                  &times;
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
