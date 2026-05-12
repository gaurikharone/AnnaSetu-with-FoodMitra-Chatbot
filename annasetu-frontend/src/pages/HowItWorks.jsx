import { Link } from 'react-router-dom'

export default function HowItWorks() {
  return (
    <div className="page">
      <h1 style={{ color: 'var(--green)' }}>How It Works</h1>
      <ol style={{ lineHeight: 1.8, maxWidth: 720 }}>
        <li>
          <strong>Register</strong> as a Donor or NGO with a secure password (hashed on the server).
        </li>
        <li>
          <strong>Donors</strong> publish surplus food with quantity, location, timings, and optional images.
        </li>
        <li>
          <strong>NGOs</strong> filter listings, send requests, and coordinate pickup.
        </li>
        <li>
          <strong>Donors accept</strong> a request; delivery status moves from pending → picked up → delivered.
        </li>
        <li>
          <strong>FoodMitra</strong> answers common questions anytime from the floating chat icon.
        </li>
      </ol>
      <p style={{ marginTop: '2rem' }}>
        <Link to="/register" className="btn btn-primary">
          Get started
        </Link>
      </p>
    </div>
  )
}
