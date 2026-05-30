import { useEffect, useState } from 'react'
import { getAllUsers, deactivateUser, getAuditLogs } from '../../services/userService'
import { registerUser } from '../../services/authService'
import LoadingSpinner from '../common/LoadingSpinner'

const INIT = { name: '', email: '', phone: '', password: '', role: 'CUSTOMER' }

export default function UserManagement() {
  const [users, setUsers]     = useState([])
  const [form, setForm]       = useState(INIT)
  const [logs, setLogs]       = useState(null)
  const [selectedUserId, setSelectedUserId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [msg, setMsg]         = useState('')
  const [error, setError]     = useState('')

  const fetchAll = async () => {
    setLoading(true)
    try { setUsers(await getAllUsers()) }
    catch { setError('Failed to load users') } finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const set = (k,v) => setForm(f=>({...f,[k]:v}))

  const handleCreate = async (e) => {
    e.preventDefault(); setSaving(true); setMsg(''); setError('')
    try {
      await registerUser(form)
      setMsg(`User "${form.name}" (${form.email}) registered with role ${form.role}`)
      setForm(INIT); fetchAll()
    } catch (err) { setError(err.response?.data?.message || 'Registration failed') }
    finally { setSaving(false) }
  }

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this user?')) return
    try {
      await deactivateUser(id)
      setMsg(`User #${id} deactivated`); fetchAll()
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
  }

  const handleLogs = async (id) => {
    setSelectedUserId(id)
    try { setLogs(await getAuditLogs(id)) }
    catch { setError('Failed to load audit logs') }
  }

  return (
    <div>
      <h1 className="page-title mb-6">User Management</h1>

      <div className="card mb-6">
        <h2 className="section-title">Register New User</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {k:'name',     l:'Full Name',         required: true},
            {k:'email',    l:'Email',    t:'email', required: true},
            {k:'phone',    l:'Phone (optional)'},
            {k:'password', l:'Password', t:'password', required: true},
          ].map(({k,l,t,required})=>(
            <div key={k}><label className="label">{l}</label>
              <input className="input" type={t||'text'} value={form[k]} onChange={e=>set(k,e.target.value)} required={!!required} /></div>
          ))}
          <div><label className="label">Role</label>
            <select className="input" value={form.role} onChange={e=>set('role',e.target.value)}>
              <option>CUSTOMER</option><option>BRANCH_OFFICER</option>
              <option>OPERATIONS_OFFICER</option><option>FINANCE_ANALYST</option><option>CORE_ADMIN</option>
            </select></div>
          <div className="sm:col-span-2 lg:col-span-3">
            <button className="btn-primary" type="submit" disabled={saving}>{saving?'Registering…':'Register User'}</button>
          </div>
        </form>
        {msg   && <div className="alert-success mt-3">{msg}</div>}
        {error && <div className="alert-error mt-3">{error}</div>}
      </div>

      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title mb-0">All Users</h2>
          <button className="btn-secondary text-sm" onClick={fetchAll}>Refresh</button>
        </div>
        {loading ? <LoadingSpinner /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr>
                {['ID','Username','Name','Email','Role','Status','Actions'].map(h=><th key={h} className="th">{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {users.map(u=>(
                  <tr key={u.userId} className="tr-hover">
                    <td className="td">{u.userId}</td>
                    <td className="td font-mono text-sm">{u.username}</td>
                    <td className="td">{u.name}</td>
                    <td className="td">{u.email}</td>
                    <td className="td"><span className="badge-blue">{u.role}</span></td>
                    <td className="td"><span className={u.active?'badge-green':'badge-red'}>{u.active?'Active':'Inactive'}</span></td>
                    <td className="td space-x-2">
                      <button className="text-xs text-brand-600 hover:underline" onClick={()=>handleLogs(u.userId)}>Logs</button>
                      {u.active && <button className="text-xs text-red-600 hover:underline" onClick={()=>handleDeactivate(u.userId)}>Deactivate</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {logs && (
        <div className="card">
          <h2 className="section-title">Audit Logs — User #{selectedUserId}</h2>
          <div className="table-wrap">
            <table className="table">
              <thead><tr>
                {['ID','Action','Description','Timestamp'].map(h=><th key={h} className="th">{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {logs.map(l=>(
                  <tr key={l.logId} className="tr-hover">
                    <td className="td">{l.logId}</td>
                    <td className="td font-medium">{l.action}</td>
                    <td className="td">{l.description}</td>
                    <td className="td">{l.timestamp?.substring(0,16)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
