import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const linkStyle = ({ isActive }) => ({
  fontWeight: isActive ? 700 : 500,
  color: isActive ? '#1B5E20' : '#33691E',
})

export default function Navbar() {
  const { user, logout, isDonor, isNgo, isAdmin } = useAuth()

  return (
    <header className="navbar">
      <Link to="/" className="logo">
        AnnaSetu <span className="logo-emoji" aria-hidden>🌉</span>
      </Link>
      <nav className="nav-links">
        <NavLink to="/" end style={linkStyle}>
          Home
        </NavLink>
        <NavLink to="/about" style={linkStyle}>
          About
        </NavLink>
        <NavLink to="/how-it-works" style={linkStyle}>
          How It Works
        </NavLink>
        {(isDonor || !user) && (
          <NavLink to="/donate-food" style={linkStyle}>
            Donate Food
          </NavLink>
        )}
        {(!user || isNgo) && (
          <NavLink to="/ngos" style={linkStyle}>
            NGOs
          </NavLink>
        )}
        <NavLink to="/contact" style={linkStyle}>
          Contact
        </NavLink>
        {isDonor && (
          <NavLink to="/donor" style={linkStyle}>
            Donor Hub
          </NavLink>
        )}
        {isNgo && (
          <NavLink to="/ngo" style={linkStyle}>
            NGO Hub
          </NavLink>
        )}
        {isAdmin && (
          <NavLink to="/admin" style={linkStyle}>
            Admin
          </NavLink>
        )}
      </nav>
      <div className="nav-auth">
        {user ? (
          <>
            <span className="nav-user">
              <i className="fa-solid fa-user-circle" /> {user.name}
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => logout()}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Register
            </Link>
          </>
        )}
      </div>
    </header>
  )
}
