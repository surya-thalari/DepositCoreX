import { useState } from 'react'
import { processMaturity, getMaturity } from '../../services/tdService'

export default function TDMaturity() {
  const [tdId, setTdId]     = useState('')
  const [action, setAction] = useState('PAYOUT')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg]       = useState('')
  const [error, setError]   = useState('')

  const handleProcess = async (e) => {
    e.preventDefault(); setLoading(true); setMsg(''); setError('')
    try {
      const r = await processMaturity(tdId, action)
      setResult(r); setMsg(`Maturity processed for TD #${tdId} — Action: ${action}`)
    } catch (err) { setError(err.response?.data?.message || 'Processing failed') }
    finally { setLoading(false) }
  }

  const handleView = async () => {
    setError('')
    try { setResult(await getMaturity(tdId)) }
    catch (err) { setError(err.response?.data?.message || 'Not found') }
  }

  return (
    <div>
      <h1 className="page-title mb-6">TD Maturity Processing</h1>
      <div className="card max-w-lg mb-6">
        <h2 className="section-title">Process Maturity</h2>
        <form onSubmit={handleProcess} className="space-y-3">
          <div><label className="label">TD ID</label>
            <input className="input" value={tdId} onChange={e=>setTdId(e.target.value)} required /></div>
          <div><label className="label">Action</label>
            <select className="input" value={action} onChange={e=>setAction(e.target.value)}>
              <option value="PAYOUT">Payout</option>
              <option value="RENEW">Renew</option>
            </select></div>
          <div className="flex gap-3">
            <button className="btn-primary" type="submit" disabled={loading}>{loading?'Processing…':'Process Maturity'}</button>
            <button type="button" className="btn-secondary" onClick={handleView}>View Record</button>
          </div>
        </form>
        {msg   && <div className="alert-success mt-3">{msg}</div>}
        {error && <div className="alert-error mt-3">{error}</div>}
      </div>

      {result && (
        <div className="card">
          <h2 className="section-title">Maturity Record</h2>
          <dl className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(result).map(([k,v])=>(
              <div key={k}>
                <dt className="text-xs text-gray-500 uppercase">{k}</dt>
                <dd className="mt-1 text-sm font-medium">{String(v ?? '—')}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}
