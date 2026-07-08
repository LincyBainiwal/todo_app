import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getTasks, createTask, updateTask, deleteTask } from '../api'
import { useThemeContext } from '../ThemeContext'
import ThemeToggle from '../components/ThemeToggle'

export default function Tasks() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useThemeContext()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [form, setForm] = useState({ title: '', description: '', due_date: '', completed: false })

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const res = await getTasks()
      setTasks(res.data)
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login')
      } else {
        setError('Failed to load tasks.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  const openCreateForm = () => {
    setEditTask(null)
    setForm({ title: '', description: '', due_date: '', completed: false })
    setShowForm(true)
  }

  const openEditForm = (task) => {
    setEditTask(task)
    setForm({
      title: task.title,
      description: task.description || '',
      due_date: task.due_date ? task.due_date.slice(0, 16) : '',
      completed: task.completed
    })
    setShowForm(true)
  }

  const handleFormChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm({ ...form, [e.target.name]: value })
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editTask) {
        const res = await updateTask(editTask.id, form)
        setTasks(tasks.map((t) => (t.id === editTask.id ? res.data : t)))
      } else {
        const res = await createTask(form)
        setTasks([...tasks, res.data])
      }
      setShowForm(false)
    } catch (err) {
      setError('Failed to save task.')
    }
  }

  const handleToggle = async (task) => {
    try {
      const res = await updateTask(task.id, { completed: !task.completed })
      setTasks(tasks.map((t) => (t.id === task.id ? res.data : t)))
    } catch {
      setError('Failed to update task.')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return
    try {
      await deleteTask(id)
      setTasks(tasks.filter((t) => t.id !== id))
    } catch {
      setError('Failed to delete task.')
    }
  }

  const pending = tasks.filter((t) => !t.completed)
  const completed = tasks.filter((t) => t.completed)

  return (
    <div className="tasks-container">
      <header className="tasks-header">
        <div className="tasks-header-left">
          <span className="tasks-logo">✅</span>
          <h1>My Tasks</h1>
        </div>
        <div className="tasks-header-right">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <button className="btn btn-primary" onClick={openCreateForm}>+ New Task</button>
          <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tasks-stats">
        <div className="stat-card">
          <span className="stat-number">{tasks.length}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{pending.length}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{completed.length}</span>
          <span className="stat-label">Completed</span>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <p>No tasks yet. Create your first task!</p>
          <button className="btn btn-primary" onClick={openCreateForm}>+ New Task</button>
        </div>
      ) : (
        <div className="tasks-list">
          {pending.length > 0 && (
            <section>
              <h2 className="section-title">Pending ({pending.length})</h2>
              {pending.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={handleToggle}
                  onEdit={openEditForm}
                  onDelete={handleDelete}
                />
              ))}
            </section>
          )}
          {completed.length > 0 && (
            <section>
              <h2 className="section-title">Completed ({completed.length})</h2>
              {completed.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={handleToggle}
                  onEdit={openEditForm}
                  onDelete={handleDelete}
                />
              ))}
            </section>
          )}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editTask ? 'Edit Task' : 'New Task'}</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleFormSubmit} className="task-form">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Task title"
                  value={form.title}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Add a description..."
                  value={form.description}
                  onChange={handleFormChange}
                  rows={3}
                />
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input
                  type="datetime-local"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleFormChange}
                />
              </div>
              <div className="form-group form-check">
                <input
                  type="checkbox"
                  name="completed"
                  id="completed"
                  checked={form.completed}
                  onChange={handleFormChange}
                />
                <label htmlFor="completed">Mark as completed</label>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const isOverdue = task.due_date && !task.completed && new Date(task.due_date) < new Date()

  return (
    <div className={`task-card ${task.completed ? 'task-completed' : ''} ${isOverdue ? 'task-overdue' : ''}`}>
      <div className="task-card-left">
        <button
          className={`task-checkbox ${task.completed ? 'checked' : ''}`}
          onClick={() => onToggle(task)}
          title={task.completed ? 'Mark incomplete' : 'Mark complete'}
        >
          {task.completed ? '✓' : ''}
        </button>
        <div className="task-info">
          <h3 className="task-title">{task.title}</h3>
          {task.description && <p className="task-description">{task.description}</p>}
          {task.due_date && (
            <span className={`task-due ${isOverdue ? 'overdue' : ''}`}>
              🕐 {new Date(task.due_date).toLocaleString()}
              {isOverdue && ' · Overdue'}
            </span>
          )}
        </div>
      </div>
      <div className="task-card-right">
        <button className="btn-icon" onClick={() => onEdit(task)} title="Edit">✏️</button>
        <button className="btn-icon btn-danger" onClick={() => onDelete(task.id)} title="Delete">🗑️</button>
      </div>
    </div>
  )
}
