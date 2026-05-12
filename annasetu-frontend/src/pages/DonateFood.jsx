import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function DonateFood() {
  const { user } = useAuth()
  return (
    <div className="page">
      <h1 style={{ color: 'var(--green)' }}>Donate Food</h1>
      <p className="muted">
        Share surplus meals from events, kitchens, or restaurants. Add pickup windows, safety confirmations, and photos
        so NGOs can plan quickly.
      </p>
      {user?.role === 'DONOR' ? (
        <p style={{ marginTop: '1.5rem' }}>
          <Link to="/donor" className="btn btn-primary">
            Go to Donor Dashboard
          </Link>
        </p>
      ) : (
        <p style={{ marginTop: '1.5rem' }}>
          <Link to="/register" className="btn btn-primary">
            Register as Donor
          </Link>
        </p>
      )}
    </div>
  )
}
