import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NGOs() {
  const { user } = useAuth()
  return (
    <div className="page">
      <h1 style={{ color: 'var(--green)' }}>For NGOs</h1>
      <p className="muted">
        Discover nearby surplus food, filter by city and dietary type, and send structured requests to donors. Track
        every delivery from acceptance to completion.
      </p>
      <div style={{ marginTop: '1.5rem' }}>
        {user?.role === 'NGO' ? (
          <Link to="/ngo" className="btn btn-primary">
            Open NGO Dashboard
          </Link>
        ) : user?.role === 'DONOR' ? (
          <p>You are logged in as a Donor. Please use the Donor dashboard instead.</p>
        ) : user?.role === 'ADMIN' ? (
          <p>Admin users should manage NGOs from the Admin dashboard.</p>
        ) : (
          <Link to="/register" className="btn btn-primary">
            Register as NGO
          </Link>
        )}
      </div>
    </div>
  )
}
