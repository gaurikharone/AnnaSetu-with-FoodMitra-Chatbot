import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, uploadFoodImage } from '../api/client'
import { useAuth } from '../context/AuthContext'

const emptyFood = {
  title: '',
  type: 'VEG',
  quantity: '',
  description: '',
  location: '',
  city: '',
  pincode: '',
  pickupTime: '',
  expiryTime: '',
  contactPhone: '',
  imagePath: '',
  packedOk: false,
  notExpiredOk: false,
  hygienicOk: false,
  recurring: false,
}

// List of major Indian cities
const CITIES = [
  'Mumbai',
  'Delhi',
  'Bangalore',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Lucknow',
  'Chandigarh',
  'Indore',
  'Surat',
  'Kochi',
  'Visakhapatnam',
  'Nagpur',
  'Bhopal',
  'Vadodara',
  'Ghaziabad',
  'Ludhiana',
  'Other (Please specify)',
]

const sidebarItems = [
  { id: 'overview', label: 'Overview', icon: 'fa-solid fa-chart-pie' },
  { id: 'add-food', label: 'Add Food', icon: 'fa-solid fa-plus-circle' },
  { id: 'my-listings', label: 'My Food Listings', icon: 'fa-solid fa-utensils' },
  { id: 'requests', label: 'Requests Received', icon: 'fa-solid fa-inbox' },
  { id: 'delivery', label: 'Delivery Status', icon: 'fa-solid fa-truck' },
]

export default function DonorDashboard() {
  const { user } = useAuth()
  const [listings, setListings] = useState([])
  const [requests, setRequests] = useState([])
  const [deliveries, setDeliveries] = useState([])
  const [notifications, setNotifications] = useState([])
  const [form, setForm] = useState(emptyFood)
  const [editId, setEditId] = useState(null)
  const [bulkJson, setBulkJson] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [activeSection, setActiveSection] = useState('overview')
  const [showCustomCity, setShowCustomCity] = useState(false)
  const [customCity, setCustomCity] = useState('')

  const load = useCallback(async () => {
    try {
      const [my, req, del, note] = await Promise.all([
        api('/api/food/my'),
        api('/api/requests/donor'),
        api('/api/delivery/status'),
        api('/api/notifications'),
      ])
      setListings(my || [])
      setRequests(req || [])
      setDeliveries(del || [])
      setNotifications(note || [])
    } catch (e) {
      setErr(e.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const stats = useMemo(() => {
    const total = listings.length
    const active = listings.filter((f) => f.status === 'AVAILABLE').length
    const reqN = requests.length
    const done = deliveries.filter((d) => d.status === 'DELIVERED').length
    return { total, active, reqN, done }
  }, [listings, requests, deliveries])

  const [validationErrors, setValidationErrors] = useState({})

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const scrollToSection = (id) => {
    setActiveSection(id)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Validation functions
  const validateFoodTitle = (title) => {
    if (!title || !title.trim()) return 'Food title is required'
    if (title.trim().length < 2) return 'Food title must be at least 2 characters'
    return ''
  }

  const validateQuantity = (qty) => {
    if (!qty || qty.trim() === '') return 'Quantity is required'
    const num = Number(qty.trim())
    if (isNaN(num) || num <= 0 || num !== Math.floor(num)) return 'Quantity must be a positive integer'
    return ''
  }

  const validateContactPhone = (phone) => {
    if (!phone || !phone.trim()) return 'Contact number is required'
    const phoneDigits = phone.replace(/\D/g, '')
    if (phoneDigits.length !== 10) return 'Contact number must be exactly 10 digits'
    return ''
  }

  const validatePincode = (pincode) => {
    if (!pincode || !pincode.trim()) return 'Pincode is required'
    const pinDigits = pincode.replace(/\D/g, '')
    if (pinDigits.length < 5 || pinDigits.length > 6) return 'Pincode must be 5-6 digits'
    return ''
  }

  const validateLocation = (location) => {
    if (!location || !location.trim()) return 'Pickup address is required'
    if (location.trim().length < 5) return 'Pickup address must be at least 5 characters'
    return ''
  }

  const validateCity = (city) => {
    if (!city || !city.trim()) return 'City is required'
    if (city.trim().length < 2) return 'City must be at least 2 characters'
    return ''
  }

  const validatePickupTime = (time) => {
    if (!time || !time.trim()) return 'Available from time is required'
    return ''
  }

  const validateExpiryTime = (time) => {
    if (!time || !time.trim()) return 'Expiry time is required'
    return ''
  }

  const validateSafetyChecklist = () => {
    if (!form.packedOk || !form.notExpiredOk || !form.hygienicOk) {
      return 'All safety checklist items must be confirmed'
    }
    return ''
  }

  const validateForm = () => {
    const newErrors = {}
    newErrors.title = validateFoodTitle(form.title)
    newErrors.quantity = validateQuantity(form.quantity)
    newErrors.contactPhone = validateContactPhone(form.contactPhone)
    newErrors.pincode = validatePincode(form.pincode)
    newErrors.location = validateLocation(form.location)
    newErrors.city = validateCity(form.city)
    newErrors.pickupTime = validatePickupTime(form.pickupTime)
    newErrors.expiryTime = validateExpiryTime(form.expiryTime)
    newErrors.safety = validateSafetyChecklist()
    setValidationErrors(newErrors)
    return !Object.values(newErrors).some(e => e !== '')
  }

  const saveFood = async (e) => {
    e.preventDefault()
    setErr('')
    setMsg('')
    
    if (!validateForm()) return

    try {
      const payload = {
        ...form,
        quantity: form.quantity?.toString().trim(),
        pickupTime: form.pickupTime,
        expiryTime: form.expiryTime,
        contactPhone: form.contactPhone,
      }
      if (editId) {
        payload.id = editId
        await api('/api/food', { method: 'PUT', body: JSON.stringify(payload) })
        setMsg('Listing updated')
      } else {
        await api('/api/food', { method: 'POST', body: JSON.stringify(payload) })
        setMsg('Food listing created')
      }
      setForm(emptyFood)
      setEditId(null)
      setShowCustomCity(false)
      setCustomCity('')
      setValidationErrors({})
      load()
    } catch (ex) {
      setErr(ex.message)
    }
  }

  const bulkAdd = async () => {
    setErr('')
    setMsg('')
    try {
      const arr = JSON.parse(bulkJson || '[]')
      await api('/api/food/bulk', { method: 'POST', body: JSON.stringify(arr) })
      setMsg('Bulk listings added')
      setBulkJson('')
      load()
    } catch (ex) {
      setErr(ex.message || 'Invalid JSON')
    }
  }

  const startEdit = (f) => {
    setEditId(f.id)
    // Check if city is in the predefined list
    const isCustomCity = !CITIES.some(c => c === f.city && c !== 'Other (Please specify)')
    setShowCustomCity(isCustomCity)
    setForm({
      title: f.title,
      type: f.type,
      quantity: String(f.quantity),
      description: f.description || '',
      location: f.location,
      city: f.city || '',
      pincode: f.pincode || '',
      pickupTime: f.pickupTime || '',
      expiryTime: f.expiryTime || '',
      contactPhone: f.contactPhone || '',
      imagePath: f.imagePath || '',
      packedOk: !!f.packedOk,
      notExpiredOk: !!f.notExpiredOk,
      hygienicOk: !!f.hygienicOk,
      recurring: !!f.recurring,
    })
    scrollToSection('add-food')
  }

  const remove = async (id) => {
    if (!confirm('Delete this listing?')) return
    await api(`/api/food?id=${id}`, { method: 'DELETE' })
    load()
  }

  const decide = async (requestId, action) => {
    await api('/api/requests/decision', {
      method: 'PUT',
      body: JSON.stringify({ requestId, action }),
    })
    load()
  }

  const deliveryUpdate = async (requestId, status) => {
    await api('/api/delivery/status', {
      method: 'PUT',
      body: JSON.stringify({ requestId, status }),
    })
    load()
  }

  const userInitials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'D'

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
        {msg && <div className="dash-msg success">{msg}</div>}
        {err && <div className="dash-msg error">{err}</div>}

        {/* Overview */}
        <section id="overview" className="dash-section">
          <h2 className="dash-section-title">Dashboard Overview</h2>
          <div className="dash-stats-grid">
            <div className="dash-stat-card">
              <div className="dash-stat-icon green"><i className="fa-solid fa-hand-holding-heart" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.total}</span>
                <span className="dash-stat-label">Total Donations</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon blue"><i className="fa-solid fa-list-check" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.active}</span>
                <span className="dash-stat-label">Active Listings</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon orange"><i className="fa-solid fa-inbox" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.reqN}</span>
                <span className="dash-stat-label">Requests Received</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon purple"><i className="fa-solid fa-circle-check" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.done}</span>
                <span className="dash-stat-label">Completed Deliveries</span>
              </div>
            </div>
          </div>

          {notifications.length > 0 && (
            <div className="dash-notifications">
              <h3><i className="fa-solid fa-bell" /> Notifications</h3>
              <ul>
                {notifications.slice(0, 5).map((n) => (
                  <li key={n.id}>{n.message}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Add Food */}
        <section id="add-food" className="dash-section">
          <h2 className="dash-section-title">{editId ? 'Edit Food Listing' : 'Add Food Listing'}</h2>
          <div className="dash-card">
            <form onSubmit={saveFood}>
              <div className="form-grid">
                <div>
                  <label>Food Title *</label>
                  <input 
                    value={form.title} 
                    onChange={(e) => setF('title', e.target.value)} 
                    placeholder="e.g., Biryani, Samosa, Pizza, Cake"
                    required 
                  />
                  {validationErrors.title && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.title}</p>}
                </div>
                <div>
                  <label>Food Type *</label>
                  <select value={form.type} onChange={(e) => setF('type', e.target.value)}>
                    <option value="VEG">Veg</option>
                    <option value="NON_VEG">Non-Veg</option>
                  </select>
                </div>
                <div>
                  <label>Quantity (people) *</label>
                  <input 
                    type="number" 
                    min="1" 
                    step="1"
                    value={form.quantity} 
                    onChange={(e) => setF('quantity', e.target.value)} 
                    placeholder="e.g., 10, 25, 50"
                    required 
                  />
                  {validationErrors.quantity && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.quantity}</p>}
                </div>
                <div>
                  <label>Contact Number (10 digits) *</label>
                  <input 
                    value={form.contactPhone} 
                    onChange={(e) => setF('contactPhone', e.target.value)} 
                    placeholder="e.g., 9876543210"
                    required
                  />
                  {validationErrors.contactPhone && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.contactPhone}</p>}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Description</label>
                  <textarea 
                    value={form.description} 
                    onChange={(e) => setF('description', e.target.value)} 
                    placeholder="e.g., Fresh Hyderabadi biryani with rice and meat"
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Pickup Address *</label>
                  <input 
                    value={form.location} 
                    onChange={(e) => setF('location', e.target.value)} 
                    placeholder="e.g., 123 Main Street, Near Railway Station"
                    required 
                  />
                  {validationErrors.location && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.location}</p>}
                </div>
                <div>
                  <label>City *</label>
                  <select 
                    value={form.city} 
                    onChange={(e) => {
                      if (e.target.value === 'OTHER') {
                        setShowCustomCity(true)
                        setF('city', '')
                      } else {
                        setShowCustomCity(false)
                        setF('city', e.target.value)
                      }
                    }}
                  >
                    <option value="">-- Select City --</option>
                    {CITIES.map((c) => (
                      <option key={c} value={c === 'Other (Please specify)' ? 'OTHER' : c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {validationErrors.city && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.city}</p>}
                </div>
                {showCustomCity && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label>Enter City Name *</label>
                    <input 
                      value={form.city} 
                      onChange={(e) => setF('city', e.target.value)} 
                      placeholder="e.g., Gandhinagar, Ranchi, Guwahati"
                      required
                    />
                    {validationErrors.city && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.city}</p>}
                  </div>
                )}
                <div>
                  <label>Pincode (5-6 digits) *</label>
                  <input 
                    value={form.pincode} 
                    onChange={(e) => setF('pincode', e.target.value)} 
                    placeholder="e.g., 400001"
                    required
                  />
                  {validationErrors.pincode && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.pincode}</p>}
                </div>
                <div>
                  <label>Available From (Date & Time) *</label>
                  <input 
                    type="datetime-local"
                    value={form.pickupTime} 
                    onChange={(e) => setF('pickupTime', e.target.value)} 
                    required
                  />
                  {validationErrors.pickupTime && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.pickupTime}</p>}
                </div>
                <div>
                  <label>Expiry Time (Date & Time) *</label>
                  <input 
                    type="datetime-local"
                    value={form.expiryTime} 
                    onChange={(e) => setF('expiryTime', e.target.value)} 
                    required
                  />
                  {validationErrors.expiryTime && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.expiryTime}</p>}
                </div>
                <div>
                  <label>Upload Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      try {
                        const path = await uploadFoodImage(file)
                        setF('imagePath', path)
                      } catch (ex) {
                        setErr(ex.message)
                      }
                    }}
                  />
                  {form.imagePath && <p className="muted" style={{ fontSize: '0.85rem' }}>Saved: {form.imagePath}</p>}
                </div>
                <div>
                  <label>
                    <input type="checkbox" checked={form.recurring} onChange={(e) => setF('recurring', e.target.checked)} />{' '}
                    Recurring donation
                  </label>
                </div>
              </div>
              <p style={{ marginTop: '0.75rem', fontWeight: 600 }}>Food safety checklist (All must be checked) *</p>
              <label>
                <input type="checkbox" checked={form.packedOk} onChange={(e) => setF('packedOk', e.target.checked)} /> Properly packed
              </label>
              <label>
                <input type="checkbox" checked={form.notExpiredOk} onChange={(e) => setF('notExpiredOk', e.target.checked)} /> Not expired
              </label>
              <label>
                <input type="checkbox" checked={form.hygienicOk} onChange={(e) => setF('hygienicOk', e.target.checked)} /> Hygienic storage
              </label>
              {validationErrors.safety && <p style={{ color: 'red', fontSize: '0.875rem', marginTop: '0.25rem' }}>{validationErrors.safety}</p>}
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-primary">
                  {editId ? 'Update' : 'Publish listing'}
                </button>
                {editId && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setEditId(null)
                      setForm(emptyFood)
                      setShowCustomCity(false)
                      setCustomCity('')
                      setValidationErrors({})
                    }}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>

        {/* My Food Listings */}
        <section id="my-listings" className="dash-section">
          <h2 className="dash-section-title">My Food Listings</h2>
          <div className="dash-card">
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Total Qty</th>
                    <th>Remaining</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listings.map((f) => (
                    <tr key={f.id}>
                      <td>{f.title}</td>
                      <td>{f.quantity}</td>
                      <td>
                        <span style={{ 
                          color: f.remainingQuantity === 0 ? '#D84315' : f.remainingQuantity < f.quantity * 0.2 ? '#FF6F00' : 'var(--green)',
                          fontWeight: 'bold'
                        }}>
                          {f.remainingQuantity !== undefined ? f.remainingQuantity : f.quantity}
                        </span>
                        {f.remainingQuantity !== undefined && f.remainingQuantity < f.quantity && (
                          <span style={{ fontSize: '0.75rem', color: '#666', marginLeft: '0.25rem' }}>
                            ({f.quantity - f.remainingQuantity} allocated)
                          </span>
                        )}
                      </td>
                      <td>{f.city || f.location}</td>
                      <td><span className="badge">{f.status}</span></td>
                      <td>
                        <button type="button" className="icon-btn-inline" title="Edit" onClick={() => startEdit(f)}>
                          <i className="fa-solid fa-pen" />
                        </button>
                        <button type="button" className="icon-btn-inline" title="Delete" onClick={() => remove(f.id)}>
                          <i className="fa-solid fa-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Requests Received */}
        <section id="requests" className="dash-section">
          <h2 className="dash-section-title">Requests Received</h2>
          <div className="dash-card">
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>NGO</th>
                    <th>Food</th>
                    <th>Qty</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td>{r.ngoName}</td>
                      <td>{r.foodTitle}</td>
                      <td>{r.quantity}</td>
                      <td>{r.message}</td>
                      <td><span className="badge">{r.status}</span></td>
                      <td>
                        {r.status === 'PENDING' && (
                          <>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => decide(r.id, 'accept')}>
                              Accept
                            </button>{' '}
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => decide(r.id, 'reject')}>
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Delivery Status */}
        <section id="delivery" className="dash-section">
          <h2 className="dash-section-title">Delivery Status</h2>
          <p className="muted">After you accept a request, mark pickup and delivery here.</p>
          <div className="dash-card">
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>NGO</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {deliveries.map((d) => (
                    <tr key={d.id}>
                      <td>{d.foodTitle}</td>
                      <td>{d.ngoName}</td>
                      <td><span className="badge">{d.status}</span></td>
                      <td>
                        {d.status === 'PENDING' && (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => deliveryUpdate(d.requestId, 'PICKED_UP')}>
                            Picked Up
                          </button>
                        )}
                        {d.status === 'PICKED_UP' && (
                          <button type="button" className="btn btn-accent btn-sm" onClick={() => deliveryUpdate(d.requestId, 'DELIVERED')}>
                            Delivered
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
