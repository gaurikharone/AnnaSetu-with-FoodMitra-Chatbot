import { useCallback, useEffect, useState } from 'react'
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip, LineChart, CartesianGrid, XAxis, YAxis, Line } from 'recharts'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function AdminOverview() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    try {
      const s = await api('/api/admin/stats')
      setStats(s)
      setErr('')
    } catch (e) {
      setErr(e.message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div>
      {err && <p className="err">{err}</p>}

      {/* Overview */}
      <section className="dash-section">
        <h2 className="dash-section-title">Dashboard Overview</h2>
        {stats && (
          <div className="dash-stats-grid">
            <div className="dash-stat-card">
              <div className="dash-stat-icon green"><i className="fa-solid fa-users" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.totalUsers}</span>
                <span className="dash-stat-label">Total Users</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon blue"><i className="fa-solid fa-hand-holding-heart" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.totalDonations}</span>
                <span className="dash-stat-label">Total Donations</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon orange"><i className="fa-solid fa-inbox" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.activeRequests}</span>
                <span className="dash-stat-label">Active Requests</span>
              </div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-icon purple"><i className="fa-solid fa-check-circle" /></div>
              <div className="dash-stat-info">
                <span className="dash-stat-number">{stats.acceptedRequests}</span>
                <span className="dash-stat-label">Accepted Requests</span>
              </div>
            </div>
          </div>
        )}

        {/* Charts Section */}
        {stats && (
          <div className="dash-charts-grid">
            {/* Request Status Overview */}
            <div className="dash-card dash-chart-card">
              <h3 className="dash-chart-title">Request Status Overview</h3>
              <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '280px' }}>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                    <Pie
                      data={[
                        { name: 'Accepted Requests', value: stats.acceptedRequests || 0 },
                        { name: 'Active Requests', value: stats.activeRequests || 0 },
                      ]}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={85}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ value }) => {
                        const total = (stats.acceptedRequests || 0) + (stats.activeRequests || 0) || 1;
                        return `${Math.round((value / total) * 100)}%`;
                      }}
                    >
                      <Cell fill="#1976D2" />
                      <Cell fill="#2E7D32" />
                    </Pie>
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value, entry) => {
                        const val = entry.payload.value;
                        const total = (stats.acceptedRequests || 0) + (stats.activeRequests || 0) || 1;
                        const percent = Math.round((val / total) * 100);
                        return `${value} ${val} (${percent}%)`;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{
                  position: 'absolute',
                  textAlign: 'center',
                  pointerEvents: 'none'
                }}>
                  <div style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>Total</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#333' }}>{(stats.acceptedRequests || 0) + (stats.activeRequests || 0)}</div>
                  <div style={{ fontSize: '12px', color: '#666', fontWeight: '500' }}>Requests</div>
                </div>
              </div>
              <p className="dash-chart-desc">Distribution of requests and donations on AnnaSetu.</p>
            </div>

            {/* Users Distribution */}
            <div className="dash-card dash-chart-card">
              <h3 className="dash-chart-title">Users Distribution</h3>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Donors', value: stats.donorCount ?? 0 },
                      { name: 'NGOs', value: stats.ngoCount ?? 0 },
                    ].filter(item => item.value > 0).length > 0 ? [
                      { name: 'Donors', value: stats.donorCount ?? 0 },
                      { name: 'NGOs', value: stats.ngoCount ?? 0 },
                    ] : [
                      { name: 'Donors', value: 1 },
                      { name: 'NGOs', value: 1 },
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ value, payload }) => {
                      const total = (stats.donorCount ?? 0) + (stats.ngoCount ?? 0) || 2;
                      const percent = Math.round((value / total) * 100);
                      return `${percent}%`;
                    }}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    <Cell fill="#2E7D32" />
                    <Cell fill="#1976D2" />
                  </Pie>
                  <Tooltip formatter={(value) => `${value} (${Math.round((value / ((stats.donorCount ?? 0) + (stats.ngoCount ?? 0) || 2)) * 100)}%)`} />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
              <p className="dash-chart-desc">Breakdown of total users by type.</p>
            </div>

            {/* Donation Overview */}
            <div className="dash-card dash-chart-card">
              <h3 className="dash-chart-title">Donation Overview</h3>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart
                  data={[
                    { month: 'Jan', donations: 0 },
                    { month: 'Feb', donations: 0 },
                    { month: 'Mar', donations: 0 },
                    { month: 'Apr', donations: 0 },
                    { month: 'May', donations: stats.totalDonations || 0 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend wrapperStyle={{ paddingTop: '10px' }} />
                  <Line
                    type="monotone"
                    dataKey="donations"
                    stroke="#2E7D32"
                    strokeWidth={2}
                    name="Total Donations"
                    connectNulls
                    dot={{ fill: '#2E7D32', r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
              <p className="dash-chart-desc">Total donations over the last 5 months.</p>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}