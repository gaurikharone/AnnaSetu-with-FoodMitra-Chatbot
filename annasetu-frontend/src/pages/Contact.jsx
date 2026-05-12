export default function Contact() {
  return (
    <div className="page">
      <h1 style={{ color: 'var(--green)' }}>Contact</h1>
      <div className="card shadow" style={{ maxWidth: 520 }}>
        <p>
          <i className="fa-solid fa-envelope" />{' '}
          <a href="mailto:support@annasetu.com">support@annasetu.com</a>
        </p>
        <p>
          <i className="fa-solid fa-phone" /> +91 1800-ANNA-SETU
        </p>
        <p className="muted">We respond within 1–2 business days.</p>
      </div>
    </div>
  )
}
