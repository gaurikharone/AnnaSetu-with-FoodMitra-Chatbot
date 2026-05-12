import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import FoodMitra from './FoodMitra'

export default function Layout() {
  const location = useLocation()
  const isDashboardRoute = ['/admin', '/donor'].some(path => location.pathname.startsWith(path)) || location.pathname === '/ngo'

  return (
    <div className={`app-shell${isDashboardRoute ? ' dashboard-shell' : ''}`}>
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      {!isDashboardRoute && <FoodMitra />}
    </div>
  )
}
