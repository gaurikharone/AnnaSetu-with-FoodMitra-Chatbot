import { Link, useLocation } from 'react-router-dom'

export default function Footer() {
  const location = useLocation()
  const isNGOPage = location.pathname === '/ngos'

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <strong>AnnaSetu 🌉</strong>
          <p className="muted">Smart platform bridging food surplus and hunger.</p>
        </div>
        <div>
          <strong>Contact</strong>
          <p>
            <i className="fa-solid fa-envelope" />{' '}
            <a href="mailto:support@annasetu.com">support@annasetu.com</a>
          </p>
          <p>
            <i className="fa-solid fa-phone" /> +91 1800-ANNA-SETU
          </p>
          {isNGOPage && (
            <p className="muted">
              101 Community Rd, Bengaluru, Karnataka 560001
            </p>
          )}
        </div>
        <div>
          <strong>Follow</strong>
          <p className="social">
            <a href="https://facebook.com" aria-label="Facebook" target="_blank" rel="noreferrer">
              <i className="fa-brands fa-facebook" />
            </a>
            <a href="https://twitter.com" aria-label="X" target="_blank" rel="noreferrer">
              <i className="fa-brands fa-x-twitter" />
            </a>
            <a href="https://instagram.com" aria-label="Instagram" target="_blank" rel="noreferrer">
              <i className="fa-brands fa-instagram" />
            </a>
          </p>
        </div>
        <div>
          <strong>Quick</strong>
          <p>
            <Link to="/donate-food">Donate food</Link>
          </p>
          <p>
            <Link to="/register">Register as NGO</Link>
          </p>
        </div>
      </div>
      <p className="footer-tagline">
        {isNGOPage
          ? 'Verified NGOs discover nearby surplus donations, send requests, and coordinate safe pickups with AnnaSetu.'
          : 'AnnaSetu is a smart platform that bridges the gap between food surplus and hunger by connecting donors and NGOs, enhanced with a chatbot FoodMitra for seamless user support.'}
      </p>
      <p className="copyright">&copy; {new Date().getFullYear()} AnnaSetu</p>
    </footer>
  )
}
