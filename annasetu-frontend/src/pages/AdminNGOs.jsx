import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

export default function AdminNGOs() {
  const [ngos, setNgos] = useState([])
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    try {
      const n = await api('/api/admin/ngos')
      setNgos(n)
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

  const handleEdit = async (ngo) => {
    const newStatus = window.prompt('Enter NGO status (ACTIVE / INACTIVE)', ngo.active ? 'ACTIVE' : 'INACTIVE')
    if (newStatus && ['ACTIVE', 'INACTIVE'].includes(newStatus.toUpperCase())) {
      await updateStatus(ngo.id, newStatus.toUpperCase())
    }
  }

  const handleDelete = async (ngo) => {
    if (window.confirm(`Delete NGO ${ngo.name}?`)) {
      try {
        await api(`/api/admin/users?id=${ngo.id}`, {
          method: 'DELETE',
        })
        await load()
      } catch (e) {
        console.error('AdminNGOs delete error', e)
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
            <h2 className="dash-section-title">Manage NGOs</h2>
            <p className="dash-page-subtitle">Monitor NGO profiles, contact details, and account status.</p>
          </div>
        </div>

        <div className="dash-card dash-card-large">
          <div className="dash-table-toolbar">
            <span className="dash-page-meta">Total NGOs: {ngos.length}</span>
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
                {ngos.map(ngo => (
                  <tr key={ngo.id}>
                    <td>{ngo.id}</td>
                    <td>{ngo.name}</td>
                    <td>{ngo.email}</td>
                    <td>{ngo.phone}</td>
                    <td>
                      <span className={`dash-status ${ngo.active ? 'active' : 'inactive'}`}>
                        {ngo.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="dash-action-group">
                        <button type="button" className="dash-btn dash-btn-icon" title="Edit NGO" onClick={() => handleEdit(ngo)}>
                          <i className="fa-solid fa-pen" aria-hidden="true" />
                        </button>
                        <button type="button" className="dash-btn dash-btn-icon dash-btn-danger" title="Delete NGO" onClick={() => handleDelete(ngo)}>
                          <i className="fa-solid fa-trash" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!ngos.length && (
                  <tr>
                    <td colSpan="6" className="muted dash-table-empty">
                      No NGOs found.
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