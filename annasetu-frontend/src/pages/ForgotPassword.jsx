import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [step, setStep] = useState(1)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const requestOtp = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const data = await api('/api/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setStep(2)
      setMessage(data.message || 'An OTP has been sent to your email address.')
    } catch (ex) {
      setError(ex.message || 'Unable to request OTP')
    }
  }

  const resetPassword = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    try {
      await api('/api/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, otp: code, password }),
      })
      setMessage('Password reset successfully. You can now login with your new password.')
      setStep(3)
    } catch (ex) {
      setError(ex.message || 'Unable to reset password')
    }
  }

  return (
    <div className="page" style={{ maxWidth: 480 }}>
      <h1 style={{ color: 'var(--green)' }}>Forgot Password</h1>
      {step === 1 && (
        <form className="card shadow" onSubmit={requestOtp} style={{ marginTop: '1rem' }}>
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {error && <p className="err">{error}</p>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
            Send OTP
          </button>
          <p className="muted" style={{ marginTop: '1rem' }}>
            Remembered your password? <Link to="/login">Login</Link>
          </p>
        </form>
      )}

      {step === 2 && (
        <form className="card shadow" onSubmit={resetPassword} style={{ marginTop: '1rem' }}>
          <label>Email</label>
          <input type="email" value={email} disabled />

          <label style={{ marginTop: '0.75rem' }}>OTP Code</label>
          <input type="text" value={code} onChange={(e) => setCode(e.target.value)} required />

          <label style={{ marginTop: '0.75rem' }}>New Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

          <label style={{ marginTop: '0.75rem' }}>Confirm Password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

          {error && <p className="err">{error}</p>}
          {message && <p className="success">{message}</p>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }}>
            Reset Password
          </button>
          <p className="muted" style={{ marginTop: '1rem' }}>
            Back to <Link to="/login">Login</Link>
          </p>
        </form>
      )}

      {step === 3 && (
        <div className="card shadow" style={{ marginTop: '1rem', padding: '1.5rem' }}>
          <p>{message}</p>
          <p className="muted">
            Go to <Link to="/login">Login</Link> to continue.
          </p>
        </div>
      )}
    </div>
  )
}
