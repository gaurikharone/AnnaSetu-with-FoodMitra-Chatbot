import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

export default function AdminDonors() {
  const [donors, setDonors] = useState([])
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    try {
      const d = await api('/api/admin/donors')
      setDonors(d)
      setErr('')
    } catch (e) {
      setErr(e.message)
    }
  }, [])

  const updateStatus = async (id, status) => {
    try {
      await api('/api/admin/user', {
        method: 'PUT',
        body: JSON.stringify({ id, status }),
      })
      await load()
    } catch (e) {
      setErr(e.message)
    }
  }

  const handleEdit = async (donor) => {
    const newStatus = window.prompt('Enter donor status (ACTIVE / INACTIVE)', donor.active ? 'ACTIVE' : 'INACTIVE')
    if (newStatus && ['ACTIVE', 'INACTIVE'].includes(newStatus.toUpperCase())) {
      await updateStatus(donor.id, newStatus.toUpperCase())
    }
  }

  const handleDelete = async (donor) => {
    if (window.confirm(`Delete donor ${donor.name}?`)) {
      try {
        await api(`/api/admin/users?id=${donor.id}`, {
          method: 'DELETE',
        })
        await load()
      } catch (e) {
        console.error('AdminDonors delete error', e)
        setErr(e.payload?.message || e.message)
      }
    }
  }

  useEffect(() => {
    load()
  }, [load])

  return (
    <div>
      {err && <p className="err">{err}</p>}

      <section className="dash-section">
        <div className="dash-page-header">
          <div>
            <h2 className="dash-section-title">Manage Donors</h2>
            <p className="dash-page-subtitle">View, search, and manage all donor accounts in one place.</p>
          </div>
        </div>

        <div className="dash-card dash-card-large">
          <div className="dash-table-toolbar">
            <span className="dash-page-meta">Total donors: {donors.length}</span>
          </div>
          <div className="dash-table-container">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {donors.map(donor => (
                  <tr key={donor.id}>
                    <td>{donor.id}</td>
                    <td>{donor.name}</td>
                    <td>{donor.email}</td>
                    <td>{donor.phone}</td>
                    <td>
                      <span className={`dash-status ${donor.active ? 'active' : 'inactive'}`}>
                        {donor.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="dash-action-group">
                        <button type="button" className="dash-btn dash-btn-icon" title="Edit donor" onClick={() => handleEdit(donor)}>
                          <i className="fa-solid fa-pen" aria-hidden="true" />
                        </button>
                        <button type="button" className="dash-btn dash-btn-icon dash-btn-danger" title="Delete donor" onClick={() => handleDelete(donor)}>
                          <i className="fa-solid fa-trash" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!donors.length && (
                  <tr>
                    <td colSpan="6" className="muted dash-table-empty">
                      No donors found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  )
}