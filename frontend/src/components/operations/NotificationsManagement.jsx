import { useEffect, useState } from 'react'
import { sendNotification, getPendingNotifications } from '../../services/notificationService'
import LoadingSpinner from '../common/LoadingSpinner'

const INIT = { userId: '', channel: 'EMAIL', message: '', category: 'Balance' }

export default function NotificationsManagement() {
  const [form, setForm]       = useState(INIT)
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(false)
  const [listLoading, setListLoading] = useState(true)
  const [msg, setMsg]         = useState('')
  const [error, setError]     = useState('')

  const fetchPending = async () => {
    setListLoading(true)
    try { setPending(await getPendingNotifications()) }
    catch { /* silent */ } finally { setListLoading(false) }
  }

  useEffect(() => { fetchPending() }, [])

  const handleSend = async (e) => {
    e.preventDefault(); setLoading(true); setMsg(''); setError('')
    try {
      const r = await sendNotification({ ...form, userId: parseInt(form.userId) })
      setMsg(`Notification #${r.notificationId} sent to user ${form.userId}`)
      setForm(INIT); fetchPending()
    } catch (err) { setError(err.response?.data?.message || 'Failed to send') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title mb-6">Notifications</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title">Send Notification</h2>
          <form onSubmit={handleSend} className="space-y-3">
            <div><label className="label">User ID</label>
              <input className="input" type="number" value={form.userId} onChange={e=>setForm(f=>({...f,userId:e.target.value}))} required /></div>
            <div><label className="label">Category</label>
              <select className="input" value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
                <option>Balance</option><option>Interest</option><option>Maturity</option><option>SI</option>
              </select></div>
            <div><label className="label">Channel</label>
              <select className="input" value={form.channel} onChange={e=>setForm(f=>({...f,channel:e.target.value}))}>
                <option>EMAIL</option><option>SMS</option><option>PUSH</option>
              </select></div>
            <div><label className="label">Message</label>
              <textarea className="input h-24 resize-none" value={form.message} onChange={e=>setForm(f=>({...f,message:e.target.value}))} required /></div>
            <button className="btn-primary w-full" type="submit" disabled={loading}>{loading?'Sending…':'Send'}</button>
          </form>
          {msg   && <div className="alert-success mt-3">{msg}</div>}
          {error && <div className="alert-error mt-3">{error}</div>}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0">Pending Notifications</h2>
            <button className="btn-secondary text-sm" onClick={fetchPending}>Refresh</button>
          </div>
          {listLoading ? <LoadingSpinner /> : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {pending.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No pending notifications</p>}
              {pending.map(n=>(
                <div key={n.notificationId} className="p-3 rounded-lg bg-gray-50 border border-gray-200 text-sm">
                  <p className="font-medium text-gray-800">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">User {n.userId} · {n.channel} · {n.createdDate?.substring(0,16)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
