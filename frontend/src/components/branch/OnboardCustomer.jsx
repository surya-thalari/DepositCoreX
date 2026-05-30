import { useState } from 'react'
import { syncCustomer, getAllCustomers, getCustomerByCif, updateCustomer } from '../../services/customerService'
import LoadingSpinner from '../common/LoadingSpinner'

const INITIAL  = { cifNumber: '', fullName: '', segment: 'RETAIL', kycStatus: 'PENDING', status: 'ACTIVE', userId: '' }
const EDIT_INIT = { cifNumber: '', kycStatus: '', status: '' }

export default function OnboardCustomer() {
  const [form, setForm]             = useState(INITIAL)
  const [editForm, setEditForm]     = useState(EDIT_INIT)
  const [editCustomer, setEditCustomer] = useState(null)
  const [customers, setCustomers]   = useState(null)
  const [loading, setLoading]       = useState(false)
  const [listLoading, setListLoading] = useState(false)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [editLoading, setEditLoading] = useState(false)
  const [msg, setMsg]               = useState('')
  const [error, setError]           = useState('')
  const [editMsg, setEditMsg]       = useState('')
  const [editError, setEditError]   = useState('')

  const set     = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setEdit = (k, v) => setEditForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setMsg(''); setError('')
    try {
      const r = await syncCustomer(form)
      setMsg(`Customer synced — CIF: ${r.cifNumber || form.cifNumber}`)
      setForm(INITIAL)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to sync customer')
    } finally { setLoading(false) }
  }

  const handleViewAll = async () => {
    setListLoading(true)
    try { setCustomers(await getAllCustomers()) }
    catch { setError('Failed to load customers') }
    finally { setListLoading(false) }
  }

  const handleLookup = async () => {
    if (!editForm.cifNumber) return
    setLookupLoading(true); setEditError(''); setEditCustomer(null)
    try {
      const c = await getCustomerByCif(editForm.cifNumber)
      setEditCustomer(c)
      setEditForm({ cifNumber: c.cifNumber, kycStatus: c.kycStatus, status: c.status })
    } catch (err) {
      setEditError(err.response?.data?.message || 'Customer not found')
    } finally { setLookupLoading(false) }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    setEditLoading(true); setEditMsg(''); setEditError('')
    try {
      await updateCustomer(editForm.cifNumber, editForm.kycStatus, editForm.status)
      setEditMsg('Customer updated successfully')
      setEditCustomer(null)
      setEditForm(EDIT_INIT)
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update customer')
    } finally { setEditLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title mb-6">Onboard Customer</h1>

      {/* Sync New Customer */}
      <div className="card mb-6">
        <h2 className="section-title">Sync New Customer</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">CIF Number *</label>
            <input className="input" value={form.cifNumber}
              onChange={e => set('cifNumber', e.target.value)} placeholder="e.g. CIF001" required />
          </div>
          <div>
            <label className="label">Full Name *</label>
            <input className="input" value={form.fullName}
              onChange={e => set('fullName', e.target.value)} placeholder="John Doe" required />
          </div>
          <div>
            <label className="label">Segment *</label>
            <select className="input" value={form.segment} onChange={e => set('segment', e.target.value)}>
              <option value="RETAIL">RETAIL</option>
              <option value="CORPORATE">CORPORATE</option>
            </select>
          </div>
          <div>
            <label className="label">User ID <span className="text-gray-400 font-normal text-xs">(optional — links customer to their login account)</span></label>
            <input className="input" type="number" value={form.userId}
              onChange={e => set('userId', e.target.value ? parseInt(e.target.value) : '')} placeholder="e.g. 3" />
          </div>
          <div>
            <label className="label">KYC Status *</label>
            <select className="input" value={form.kycStatus} onChange={e => set('kycStatus', e.target.value)}>
              <option>PENDING</option><option>VERIFIED</option><option>REJECTED</option>
            </select>
          </div>
          <div>
            <label className="label">Account Status *</label>
            <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
              <option>ACTIVE</option><option>INACTIVE</option><option>SUSPENDED</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex gap-3 pt-2">
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Syncing…' : 'Sync Customer'}
            </button>
          </div>
        </form>
        {msg   && <div className="alert-success mt-3">{msg}</div>}
        {error && <div className="alert-error mt-3">{error}</div>}
      </div>

      {/* Edit Customer Statuses */}
      <div className="card mb-6">
        <h2 className="section-title">Edit Customer Statuses</h2>
        <div className="flex gap-3 mb-4">
          <input className="input flex-1" placeholder="Enter CIF Number to look up"
            value={editForm.cifNumber} onChange={e => setEdit('cifNumber', e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLookup()} />
          <button className="btn-secondary whitespace-nowrap" onClick={handleLookup} disabled={lookupLoading}>
            {lookupLoading ? 'Looking up…' : 'Look Up'}
          </button>
        </div>
        {editCustomer && (
          <form onSubmit={handleUpdate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 p-3 bg-gray-50 rounded-lg text-sm">
              <span className="font-medium text-gray-800">{editCustomer.fullName}</span>
              <span className="badge-blue ml-2">{editCustomer.segment}</span>
              <span className="text-gray-400 ml-2 text-xs">CIF: {editCustomer.cifNumber}</span>
            </div>
            <div>
              <label className="label">KYC Status</label>
              <select className="input" value={editForm.kycStatus} onChange={e => setEdit('kycStatus', e.target.value)}>
                <option>PENDING</option><option>VERIFIED</option><option>REJECTED</option>
              </select>
            </div>
            <div>
              <label className="label">Account Status</label>
              <select className="input" value={editForm.status} onChange={e => setEdit('status', e.target.value)}>
                <option>ACTIVE</option><option>INACTIVE</option><option>SUSPENDED</option>
              </select>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button className="btn-primary" type="submit" disabled={editLoading}>
                {editLoading ? 'Updating…' : 'Update Customer'}
              </button>
              <button type="button" className="btn-secondary"
                onClick={() => { setEditCustomer(null); setEditForm(EDIT_INIT) }}>
                Cancel
              </button>
            </div>
          </form>
        )}
        {editMsg   && <div className="alert-success mt-3">{editMsg}</div>}
        {editError && <div className="alert-error mt-3">{editError}</div>}
      </div>

      {/* All Customers */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title mb-0">All Customers</h2>
          <button className="btn-secondary text-sm" onClick={handleViewAll}>Load / Refresh</button>
        </div>
        {listLoading && <LoadingSpinner />}
        {customers && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr>
                {['CIF','Name','Segment','KYC Status','Account Status','Created'].map(h =>
                  <th key={h} className="th">{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {customers.map(c => (
                  <tr key={c.cifNumber} className="tr-hover">
                    <td className="td font-mono">{c.cifNumber}</td>
                    <td className="td font-medium">{c.fullName}</td>
                    <td className="td"><span className="badge-blue">{c.segment}</span></td>
                    <td className="td">
                      <span className={c.kycStatus === 'VERIFIED' ? 'badge-green' : c.kycStatus === 'REJECTED' ? 'badge-red' : 'badge-yellow'}>
                        {c.kycStatus}
                      </span>
                    </td>
                    <td className="td">
                      <span className={c.status === 'ACTIVE' ? 'badge-green' : 'badge-red'}>{c.status}</span>
                    </td>
                    <td className="td text-gray-400 text-xs">
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
