import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'

export default function AdminRequests() {
  const [requests, setRequests] = useState([])
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    try {
      const r = await api('/api/admin/requests')
      setRequests(r)
      setErr('')
    } catch (e) {
      setErr(e.message)
    }
  }, [])

  const updateRequestStatus = async (id, status) => {
    try {
      await api('/api/admin/requests', {
        method: 'PUT',
        body: JSON.stringify({ id, status }),
      })
      await load()
    } catch (e) {
      setErr(e.message)
    }
  }

  const deleteRequest = async (id) => {
    try {
      await api(`/api/admin/requests?id=${id}`, {
        method: 'DELETE',
      })
      await load()
    } catch (e) {
      console.error('AdminRequests delete error', e)
      setErr(e.payload?.message || e.message)
    }
  }

  const handleEdit = async (request) => {
    const newStatus = window.prompt('Enter request status (PENDING / ACCEPTED / REJECTED)', request.status || 'PENDING')
    if (newStatus) {
      const normalized = newStatus.toUpperCase()
      if (['PENDING', 'ACCEPTED', 'REJECTED'].includes(normalized)) {
        await updateRequestStatus(request.id, normalized)
      }
    }
  }

  const handleDelete = async (request) => {
    if (window.confirm(`Delete request #${request.id}?`)) {
      await deleteRequest(request.id)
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
            <h2 className="dash-section-title">Manage Requests</h2>
            <p className="dash-page-subtitle">Review incoming requests and track request status at a glance.</p>
          </div>
        </div>

        <div className="dash-card dash-card-large">
          <div className="dash-table-toolbar">
            <span className="dash-page-meta">Total requests: {requests.length}</span>
          </div>
          <div className="dash-table-container">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Food Item</th>
                  <th>Requester</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map(request => {
                  const statusValue = (request.status || 'PENDING').toUpperCase()
                  const statusClass = statusValue.toLowerCase().replace(/\s+/g, '-')
                  return (
                    <tr key={request.id}>
                      <td>{request.id}</td>
                      <td>{request.foodTitle}</td>
                      <td>{request.ngoName}</td>
                      <td>
                        <span className={`dash-status ${statusClass}`}>
                          {statusValue}
                        </span>
                      </td>
                      <td>{new Date(request.createdAt).toLocaleDateString()}</td>
                      <td>
                      <div className="dash-action-group">
                        <button type="button" className="dash-btn dash-btn-icon" title="Edit request" onClick={() => handleEdit(request)}>
                          <i className="fa-solid fa-pen" aria-hidden="true" />
                        </button>
                        <button type="button" className="dash-btn dash-btn-icon dash-btn-danger" title="Delete request" onClick={() => handleDelete(request)}>
                          <i className="fa-solid fa-trash" aria-hidden="true" />
                        </button>
                      </div>
                      </td>
                    </tr>
                  )
                })}
                {!requests.length && (
                  <tr>
                    <td colSpan="6" className="muted dash-table-empty">
                      No requests found.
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