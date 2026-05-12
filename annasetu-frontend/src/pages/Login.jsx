import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('DONOR')
  const [err, setErr] = useState('')

  const redirectFor = (r) => {
    if (loc.state?.from) return loc.state.from
    if (r === 'ADMIN') return '/admin'
    if (r === 'NGO') return '/ngo'
    return '/donor'
  }

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    try {
      const data = await login({ email, password, role })
      nav(redirectFor(data.role))
    } catch (ex) {
      setErr(ex.message || 'Login failed')
    }
  }

  return (
    <div className="page" style={{ maxWidth: 480 }}>
      <h1 style={{ color: 'var(--green)' }}>Login</h1>
      <form className="card shadow" onSubmit={submit} style={{ marginTop: '1rem' }}>
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label style={{ marginTop: '0.75rem' }}>Password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <label style={{ marginTop: '0.75rem' }}>Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="DONOR">Donor</option>
          <option value="NGO">NGO</option>
          <option value="ADMIN">Admin</option>
        </select>
        {err && <p className="err">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
          Login
        </button>
        {role !== 'ADMIN' && (
          <>
            <p className="muted" style={{ marginTop: '1rem' }}>
              No account? <Link to="/register">Register</Link>
            </p>
            <p className="muted" style={{ marginTop: '0.5rem' }}>
              Forgot your password? <Link to="/forgot-password">Reset it here</Link>
            </p>
          </>
        )}
      </form>
    </div>
  )
}
