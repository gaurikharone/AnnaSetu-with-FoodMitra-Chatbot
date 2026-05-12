import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const sidebarItems = [
  { id: 'overview', label: 'Overview', icon: 'fa-solid fa-chart-pie', path: '/donor' },
  { id: 'add-food', label: 'Add Food', icon: 'fa-solid fa-plus-circle', path: '/donor/add-food' },
  { id: 'my-listings', label: 'My Food Listings', icon: 'fa-solid fa-utensils', path: '/donor/listings' },
  { id: 'requests', label: 'Requests Received', icon: 'fa-solid fa-inbox', path: '/donor/requests' },
  { id: 'delivery', label: 'Delivery Status', icon: 'fa-solid fa-truck', path: '/donor/delivery' },
]

export default function DonorLayout() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const userInitials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() || 'D'

  const activeItem = sidebarItems.find((item) => {
    if (item.path === '/donor') return location.pathname === '/donor'
    return location.pathname.startsWith(item.path)
  })?.id

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-user-card">
          <div className="dash-avatar">{userInitials}</div>
          <div className="dash-user-info">
            <span className="dash-user-name">{user?.name || 'Donor'}</span>
            <span className="dash-user-email">{user?.email || ''}</span>
          </div>
        </div>

        <nav className="dash-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              className={`dash-nav-item ${activeItem === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <i className={item.icon} />
              <span>{item.label}</span>
            </button>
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
