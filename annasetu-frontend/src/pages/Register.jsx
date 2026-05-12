import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export default function Register() {
  const nav = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'DONOR',
    donorSubtype: 'RESTAURANT',
  })
  const [err, setErr] = useState('')
  const [errors, setErrors] = useState({})

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  // Validation functions
  const validateFullName = (name) => {
    if (!name || !name.trim()) return 'Full name is required'
    const parts = name.trim().split(/\s+/)
    if (parts.length < 2) return 'Full name must contain at least first name and last name'
    return ''
  }

  const validateEmail = (email) => {
    if (!email || !email.trim()) return 'Email is required'
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) return 'Email must be in valid format (example@domain.com)'
    return ''
  }

  const validatePassword = (password) => {
    if (!password) return 'Password is required'
    if (password.length < 6) return 'Password must be at least 6 characters'
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter'
    if (!/[0-9]/.test(password)) return 'Password must contain at least one digit'
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return 'Password must contain at least one special character'
    return ''
  }

  const validatePhone = (phone) => {
    if (!phone || !phone.trim()) return 'Phone number is required'
    const phoneRegex = /^[0-9]{10}$/
    if (!phoneRegex.test(phone.replace(/\D/g, ''))) return 'Phone number must be exactly 10 digits'
    return ''
  }

  const validateConfirmPassword = (password, confirm) => {
    if (!confirm) return 'Confirm password is required'
    if (password !== confirm) return 'Passwords do not match'
    return ''
  }

  const validateForm = () => {
    const newErrors = {}
    newErrors.name = validateFullName(form.name)
    newErrors.email = validateEmail(form.email)
    newErrors.password = validatePassword(form.password)
    newErrors.confirmPassword = validateConfirmPassword(form.password, form.confirmPassword)
    newErrors.phone = validatePhone(form.phone)
    setErrors(newErrors)
    return !Object.values(newErrors).some(e => e !== '')
  }

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    
    if (!validateForm()) return

    try {
      await api('/api/register', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      nav('/login')
    } catch (ex) {
      setErr(ex.message || 'Registration failed')
    }
  }

  return (
    <div className="page" style={{ maxWidth: 560 }}>
      <h1 style={{ color: 'var(--green)' }}>Register</h1>
      <form className="card shadow" onSubmit={submit} style={{ marginTop: '1rem' }}>
        <div className="form-grid">
          <div>
            <label>Full Name (First, Middle, Last)</label>
            <input 
              value={form.name} 
              onChange={(e) => set('name', e.target.value)} 
              placeholder="e.g., John Michael Doe"
              required 
            />
            {errors.name && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.name}</p>}
          </div>
          <div>
            <label>Email</label>
            <input 
              type="email" 
              value={form.email} 
              onChange={(e) => set('email', e.target.value)} 
              placeholder="example@domain.com"
              required 
            />
            {errors.email && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.email}</p>}
          </div>
          <div>
            <label>Password</label>
            <input 
              type="password" 
              value={form.password} 
              onChange={(e) => set('password', e.target.value)} 
              placeholder="Min 6 chars, 1 uppercase, 1 digit, 1 special char"
              required 
            />
            {errors.password && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.password}</p>}
          </div>
          <div>
            <label>Confirm Password</label>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => set('confirmPassword', e.target.value)}
              placeholder="Re-enter your password"
              required
            />
            {errors.confirmPassword && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.confirmPassword}</p>}
          </div>
          <div>
            <label>Phone Number</label>
            <input 
              value={form.phone} 
              onChange={(e) => set('phone', e.target.value)} 
              placeholder="10 digit number"
              required
            />
            {errors.phone && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{errors.phone}</p>}
          </div>
          <div>
            <label>Role</label>
            <select value={form.role} onChange={(e) => set('role', e.target.value)}>
              <option value="DONOR">Donor (Wedding / Caterer / Restaurant)</option>
              <option value="NGO">NGO</option>
            </select>
          </div>
        </div>
        {form.role === 'DONOR' && (
          <div style={{ marginTop: '0.75rem' }}>
            <label>Donor type</label>
            <select value={form.donorSubtype} onChange={(e) => set('donorSubtype', e.target.value)}>
              <option value="WEDDING">Wedding</option>
              <option value="CATERER">Caterer</option>
              <option value="RESTAURANT">Restaurant</option>
            </select>
          </div>
        )}
        {err && <p className="err">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Create account
        </button>
        <p className="muted" style={{ marginTop: '1rem' }}>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  )
}
