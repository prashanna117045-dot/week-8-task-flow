import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const EMPTY = { title: '', description: '', dueDate: '' }

export default function Dashboard() {
  const { api, email, logout } = useAuth()
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setTasks(await api('/tasks'))
      setError('')
    } catch (err) {
      setError(err.message)
    }
    setLoading(false)
  }, [api])

  useEffect(() => { load() }, [load])

  // Runs a request and shows any error in the notification bar
  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  const replace = (saved) => setTasks((list) => list.map((t) => (t._id === saved._id ? saved : t)))
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function reset() {
    setForm(EMPTY)
    setEditingId(null)
  }

  function submit(e) {
    e.preventDefault()
    run(async () => {
      if (editingId) replace(await api(`/tasks/${editingId}`, 'PUT', form))
      else {
        const created = await api('/tasks', 'POST', form)
        setTasks((list) => [...list, created])
      }
      reset()
    })
  }

  function edit(task) {
    setEditingId(task._id)
    setForm({ title: task.title, description: task.description, dueDate: task.dueDate.slice(0, 10) })
  }

  const toggle = (task) => run(async () =>
    replace(await api(`/tasks/${task._id}`, 'PUT', { isCompleted: !task.isCompleted })))

  const remove = (id) => run(async () => {
    await api(`/tasks/${id}`, 'DELETE') // remove from screen only after success
    setTasks((list) => list.filter((t) => t._id !== id))
    if (id === editingId) reset()
  })

  return (
    <main>
      <header>
        <h1>My tasks</h1>
        <div>{email} <button className="plain" onClick={logout}>Log out</button></div>
      </header>
      {error && <p className="notice" role="alert">{error} <button className="plain" onClick={load}>Reload</button></p>}

      <form onSubmit={submit}>
        <label>Title
          <input name="title" value={form.title} onChange={change} maxLength="100" required />
        </label>
        <label>Description
          <textarea name="description" value={form.description} onChange={change} maxLength="500" required />
        </label>
        <label>Due date
          <input type="date" name="dueDate" value={form.dueDate} onChange={change} required />
        </label>
        <button disabled={busy}>{editingId ? 'Save changes' : 'Add task'}</button>
        {editingId && <button type="button" className="plain" onClick={reset}>Cancel edit</button>}
      </form>

      <section className="grid">
        {loading && [1, 2, 3].map((n) => <div key={n} className="skeleton" />)}
        {!loading && tasks.length === 0 && <p>No tasks yet. Add your first one above.</p>}
        {tasks.map((task) => (
          <article key={task._id} className={task.isCompleted ? 'task done' : 'task'}>
            <h2>{task.title}</h2>
            <p>{task.description}</p>
            <p>Due: {task.dueDate.slice(0, 10)}</p>
            <button className="plain" disabled={busy} onClick={() => toggle(task)}>
              {task.isCompleted ? 'Mark as not done' : 'Mark as done'}
            </button>
            <button className="plain" disabled={busy} onClick={() => edit(task)}>Edit</button>
            <button className="plain" disabled={busy} onClick={() => remove(task._id)}>Delete</button>
          </article>
        ))}
      </section>
    </main>
  )
}
