import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import logo from '../assets/logo.svg'

export default function Register() {
  const { token, authenticate } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (token) return <Navigate to="/" replace />

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await authenticate('signup', form)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="narrow">
      <img src={logo} alt="" width="48" />
      <h1>Create your account</h1>
      {error && <p className="notice" role="alert">{error}</p>}
      <form onSubmit={submit}>
        <label>Email
          <input type="email" name="email" value={form.email} onChange={change} required />
        </label>
        <label>Password
          <input type="password" name="password" value={form.password} onChange={change} minLength="6" required />
        </label>
        <button disabled={busy}>{busy ? 'Please wait…' : 'Sign up'}</button>
      </form>
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </main>
  )
}
