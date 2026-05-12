import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

const sidebarItems = [
  { id: 'overview', label: 'Overview', icon: 'fa-solid fa-chart-pie' },
  { id: 'available-food', label: 'Available Food', icon: 'fa-solid fa-utensils' },
  { id: 'my-requests', label: 'My Requests', icon: 'fa-solid fa-inbox' },
  { id: 'delivery', label: 'Delivery Tracking', icon: 'fa-solid fa-truck' },
]

export default function NGODashboard() {
  const { user } = useAuth()
  const [city, setCity] = useState('')
  const [type, setType] = useState('ALL')
  const [time, setTime] = useState('')
  const [foods, setFoods] = useState([])
  const [myReq, setMyReq] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [modal, setModal] = useState(null)
  const [qty, setQty] = useState('10')
  const [message, setMessage] = useState('')
  const [err, setErr] = useState('')
  const [activeSection, setActiveSection] = useState('overview')

  const loadFood = useCallback(async () => {
    const q = new URLSearchParams()
    if (city) q.set('city', city)
    if (type && type !== 'ALL') q.set('type', type)
    if (time) q.set('time', time)
    const list = await api(`/api/food?${q.toString()}`)
    setFoods(list || [])
  }, [city, type, time])

  const loadAll = useCallback(async () => {
    try {
      await loadFood()
      const [r, d] = await Promise.all([
        api('/api/requests/ngo'),
        api('/api/delivery/status'),
      ])
      setMyReq(r || [])
      setDeliveries(d || [])
      setErr('')
    } catch (e) {
      setErr(e.message)
    }
  }, [loadFood])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  const stats = useMemo(() => {
    return {
      total: myReq.length,
      accepted: myReq.filter((x) => x.status === 'ACCEPTED').length,
      done: deliveries.filter((x) => x.status === 'DELIVERED').length,
    }
  }, [myReq, deliveries])

  const submitRequest = async () => {
    console.log('Submit clicked, modal:', modal, 'qty:', qty, 'message:', message)
    if (!modal) {
      console.log('No modal, returning')
      return
    }
    setErr('')
    try {
      const payload = {
        foodId: modal.id,
        quantity: Number(qty) || 1,
        message,
      }
      console.log('Sending payload:', payload)
      await api('/api/requests', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      console.log('Request succeeded')
      setModal(null)
      setMessage('')
      loadAll()
    } catch (e) {
      console.log('Request failed:', e.message)
      setErr(e.message)
    }
  }

  const scrollToSection = (id) => {
    setActiveSection(id)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const userInitials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'N'

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div className="dash-user-card">
          <div className="dash-avatar">{userInitials}</div>
          <div className="dash-user-info">
            <span className="dash-user-name">{user?.name || 'NGO'}</span>
            <span className="dash-user-email">{user?.email || ''}</span>
          </div>
        </div>

        <nav className="dash-nav">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              className={`dash-nav-item ${activeSection === item.id ? 'active' : ''}`}
              onClick={() => scrollToSection(item.id)}
            >
              <i className={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="dash-main">
        {err && <p className="err">{err}</p>}

        {/* Overview */}
        <section id="overview" className="dash-section">
          <h2 className="dash-section-title">Dashboard Overview</h2>
          <div className="dash-stats-grid">
            <div className="dash-stat-card">
              <div className="dash-stat-icon green"><i className="fa-solid fa-bag-shopping" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.total}</span>
                <span className="dash-stat-label">Total Requests</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon blue"><i className="fa-solid fa-check-circle" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.accepted}</span>
                <span className="dash-stat-label">Accepted</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon purple"><i className="fa-solid fa-box-open" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.done}</span>
                <span className="dash-stat-label">Completed Deliveries</span>
              </div>
            </div>
          </div>

        </section>

        {/* Available Food */}
        <section id="available-food" className="dash-section">
          <h2 className="dash-section-title">Available Food Listings</h2>
          <div className="dash-card">
            <div className="form-grid" style={{ marginBottom: '1rem' }}>
              <div>
                <label>Location / City</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Filter" />
              </div>
              <div>
                <label>Food Type</label>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="ALL">All</option>
                  <option value="VEG">Veg</option>
                  <option value="NON_VEG">Non-Veg</option>
                </select>
              </div>
              <div>
                <label>Time hint</label>
                <input value={time} onChange={(e) => setTime(e.target.value)} placeholder="e.g. PM" />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => loadFood()}>
                  Apply filters
                </button>
              </div>
            </div>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Donor</th>
                    <th>Total Qty</th>
                    <th>Remaining</th>
                    <th>Location</th>
                    <th>Pickup</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map((f) => (
                    <tr key={f.id}>
                      <td>{f.title}</td>
                      <td>{f.donorName}</td>
                      <td>{f.quantity}</td>
                      <td>
                        <span style={{ 
                          color: (f.remainingQuantity !== undefined ? f.remainingQuantity : f.quantity) === 0 ? '#D84315' : (f.remainingQuantity !== undefined ? f.remainingQuantity : f.quantity) < f.quantity * 0.2 ? '#FF6F00' : 'var(--green)',
                          fontWeight: 'bold'
                        }}>
                          {f.remainingQuantity !== undefined ? f.remainingQuantity : f.quantity}
                        </span>
                      </td>
                      <td>{f.city || f.location}</td>
                      <td>{f.pickupTime}</td>
                      <td>
                        <button 
                          type="button" 
                          className="btn btn-primary btn-sm" 
                          disabled={(f.remainingQuantity !== undefined ? f.remainingQuantity : f.quantity) === 0}
                          onClick={() => { setModal(f); setQty(Math.min(10, f.remainingQuantity !== undefined ? f.remainingQuantity : f.quantity)); }}
                        >
                          {(f.remainingQuantity !== undefined ? f.remainingQuantity : f.quantity) === 0 ? 'Fully Allocated' : 'View & Request'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* My Requests */}
        <section id="my-requests" className="dash-section">
          <h2 className="dash-section-title">My Requests</h2>
          <div className="dash-card">
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Donor</th>
                    <th>Quantity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myReq.map((r) => (
                    <tr key={r.id}>
                      <td>{r.foodTitle}</td>
                      <td>{r.donorName}</td>
                      <td>{r.quantity}</td>
                      <td>
                        <span className="badge">{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Delivery Tracking */}
        <section id="delivery" className="dash-section">
          <h2 className="dash-section-title">Delivery Tracking</h2>
          <div className="dash-card">
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Status</th>
                    <th>Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((d) => (
                    <tr key={d.id}>
                      <td>{d.foodTitle}</td>
                      <td>
                        <span className="badge">{d.status}</span>
                      </td>
                      <td className="muted">{d.updatedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '1rem' }}>
          <div className="card shadow" style={{ maxWidth: 600, width: '100%', maxHeight: '90vh', overflow: 'auto', padding: 0 }}>
            {/* Image Section */}
            {modal.imagePath && (
              <div style={{ width: '100%', height: 300, backgroundColor: '#f0f0f0', overflow: 'hidden' }}>
                <img 
                  src={modal.imagePath} 
                  alt={modal.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}
            
            {/* Content Section */}
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.5rem 0', color: 'var(--green)' }}>{modal.title}</h2>
                  <p className="muted" style={{ margin: 0 }}>By: <strong>{modal.donorName}</strong></p>
                </div>
                <span className="badge" style={{ backgroundColor: modal.type === 'VEG' ? '#4CAF50' : '#FF6F00', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.25rem', fontSize: '0.85rem' }}>
                  {modal.type === 'VEG' ? '🥬 Vegetarian' : '🍗 Non-Veg'}
                </span>
              </div>

              {/* Description */}
              {modal.description && (
                <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f9f9f9', borderRadius: '0.5rem', borderLeft: '4px solid var(--green)' }}>
                  <p style={{ margin: 0, lineHeight: '1.6' }}><strong>Description:</strong> {modal.description}</p>
                </div>
              )}

              {/* Key Details Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: '#f5f5f5', borderRadius: '0.5rem' }}>
                  <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>Total Quantity</p>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--green)' }}>{modal.quantity} servings</p>
                </div>
                <div style={{ padding: '0.75rem', backgroundColor: (modal.remainingQuantity || modal.quantity) === 0 ? '#ffebee' : '#f5f5f5', borderRadius: '0.5rem', borderLeft: (modal.remainingQuantity || modal.quantity) === 0 ? '4px solid #D84315' : 'none' }}>
                  <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>Remaining Available</p>
                  <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: (modal.remainingQuantity || modal.quantity) === 0 ? '#D84315' : 'var(--green)' }}>
                    {modal.remainingQuantity !== undefined ? modal.remainingQuantity : modal.quantity} servings
                  </p>
                  {modal.requestedByCurrentNgo > 0 && (
                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#2196F3' }}>
                      You already requested: {modal.requestedByCurrentNgo}
                    </p>
                  )}
                </div>
                <div style={{ padding: '0.75rem', backgroundColor: '#f5f5f5', borderRadius: '0.5rem' }}>
                  <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>Available From</p>
                  <p style={{ margin: 0, fontSize: '1rem', fontWeight: '600' }}>{modal.pickupTime}</p>
                </div>
                <div style={{ padding: '0.75rem', backgroundColor: '#fff3e0', borderRadius: '0.5rem', borderLeft: '3px solid #FF6F00' }}>
                  <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>Expires At</p>
                  <p style={{ margin: 0, fontSize: '1rem', fontWeight: '600', color: '#D84315' }}>{modal.expiryTime}</p>
                </div>
                <div style={{ padding: '0.75rem', backgroundColor: '#f5f5f5', borderRadius: '0.5rem' }}>
                  <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>Food Type</p>
                  <p style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>{modal.type === 'VEG' ? '🥬 Veg' : '🍗 Non-Veg'}</p>
                </div>
              </div>

              {/* Location Details */}
              <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#e8f5e9', borderRadius: '0.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>📍 Pickup Location</p>
                    <p style={{ margin: 0, fontWeight: '600' }}>{modal.location}</p>
                  </div>
                  <div>
                    <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>🏙️ City</p>
                    <p style={{ margin: 0, fontWeight: '600' }}>{modal.city}</p>
                  </div>
                  <div>
                    <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>📮 Pincode</p>
                    <p style={{ margin: 0, fontWeight: '600' }}>{modal.pincode}</p>
                  </div>
                  <div>
                    <p className="muted" style={{ margin: '0 0 0.25rem 0', fontSize: '0.85rem' }}>📞 Contact</p>
                    <p style={{ margin: 0, fontWeight: '600' }}>{modal.contactPhone}</p>
                  </div>
                </div>
              </div>

              {/* Safety Checklist */}
              <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f0f7ff', borderRadius: '0.5rem', borderLeft: '4px solid #2196F3' }}>
                <p style={{ margin: '0 0 0.75rem 0', fontWeight: '600', color: '#1565C0' }}>✅ Food Safety Verified</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <p style={{ margin: 0, fontSize: '0.95rem' }}>
                    {modal.packedOk ? '✓' : '✗'} <strong>Properly packed</strong>
                  </p>
                  <p style={{ margin: 0, fontSize: '0.95rem' }}>
                    {modal.notExpiredOk ? '✓' : '✗'} <strong>Not expired</strong>
                  </p>
                  <p style={{ margin: 0, fontSize: '0.95rem' }}>
                    {modal.hygienicOk ? '✓' : '✗'} <strong>Hygienic storage</strong>
                  </p>
                </div>
              </div>

              {/* Request Form */}
              <div style={{ borderTop: '1px solid #e0e0e0', paddingTop: '1rem' }}>
                <h3 style={{ margin: '0 0 1rem 0' }}>Submit Request</h3>
                <label style={{ display: 'block', marginBottom: '0.75rem' }}>
                  <span className="muted" style={{ fontSize: '0.85rem' }}>
                    Required Quantity (max: {modal.remainingQuantity !== undefined ? modal.remainingQuantity : modal.quantity})
                    {modal.requestedByCurrentNgo > 0 && (
                      <span style={{ color: '#2196F3', marginLeft: '0.5rem' }}>
                        (You already have {modal.requestedByCurrentNgo} pending/accepted)
                      </span>
                    )}
                  </span>
                  <input 
                    type="number" 
                    min="1" 
                    max={modal.remainingQuantity !== undefined ? modal.remainingQuantity : modal.quantity} 
                    value={qty} 
                    onChange={(e) => setQty(e.target.value)}
                    disabled={(modal.remainingQuantity !== undefined ? modal.remainingQuantity : modal.quantity) === 0}
                    style={{ width: '100%', marginTop: '0.25rem' }}
                  />
                </label>
                <label style={{ display: 'block', marginBottom: '1rem' }}>
                  <span className="muted" style={{ fontSize: '0.85rem' }}>Message to Donor (optional)</span>
                  <textarea 
                    value={message} 
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell the donor about your organization and needs..."
                    style={{ width: '100%', marginTop: '0.25rem', minHeight: '80px' }}
                  />
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    onClick={() => { console.log('Button clicked!'); submitRequest(); }}
                    style={{ flex: 1 }}
                  >
                    Send Request ({modal.remainingQuantity !== undefined ? modal.remainingQuantity : modal.quantity} left)
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => setModal(null)} style={{ flex: 1 }}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  )
}
