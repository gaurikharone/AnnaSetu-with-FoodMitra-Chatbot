import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const sidebarItems = [
  { id: 'overview', label: 'Overview', icon: 'fa-solid fa-chart-pie', path: '/admin/overview' },
  { id: 'donors', label: 'Manage Donors', icon: 'fa-solid fa-handshake', path: '/admin/donors' },
  { id: 'ngos', label: 'Manage NGOs', icon: 'fa-solid fa-heart', path: '/admin/ngos' },
  { id: 'requests', label: 'Manage Requests', icon: 'fa-solid fa-inbox', path: '/admin/requests' },
]

export default function AdminDashboard() {
  const { user } = useAuth()
  const location = useLocation()

  const userInitials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'A'

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-user-card">
          <div className="dash-avatar">{userInitials}</div>
          <div className="dash-user-info">
            <span className="dash-user-name">{user?.name || 'Admin'}</span>
            <span className="dash-user-email">{user?.email || ''}</span>
          </div>
        </div>

        <nav className="dash-nav">
          {sidebarItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`dash-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <i className={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dash-main">
        <Outlet />
      </main>
    </div>
  )
}
