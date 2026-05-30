import { useState } from 'react'
import { closePremature, getClosure } from '../../services/tdService'

export default function TDPrematureClosure() {
  const [tdId, setTdId]       = useState('')
  const [penalRate, setPenal] = useState('1.0')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg]         = useState('')
  const [error, setError]     = useState('')

  const handleClose = async (e) => {
    e.preventDefault(); setLoading(true); setMsg(''); setError('')
    try {
      const r = await closePremature(tdId, parseFloat(penalRate))
      setResult(r)
      setMsg(`TD #${tdId} closed. Penalty applied: ${penalRate}%`)
    } catch (err) { setError(err.response?.data?.message || 'Closure failed') }
    finally { setLoading(false) }
  }

  const handleView = async () => {
    setError('')
    try { setResult(await getClosure(tdId)) }
    catch (err) { setError(err.response?.data?.message || 'Not found') }
  }

  return (
    <div>
      <h1 className="page-title mb-6">TD Premature Closure</h1>
      <div className="card max-w-lg mb-6">
        <h2 className="section-title">Process Premature Closure</h2>
        <form onSubmit={handleClose} className="space-y-3">
          <div><label className="label">TD ID</label>
            <input className="input" value={tdId} onChange={e=>setTdId(e.target.value)} required /></div>
          <div><label className="label">Penal Rate (%)</label>
            <input className="input" type="number" step="0.1" min="0" value={penalRate} onChange={e=>setPenal(e.target.value)} /></div>
          <div className="flex gap-3">
            <button className="btn-danger" type="submit" disabled={loading}>{loading?'Processing…':'Close TD'}</button>
            <button type="button" className="btn-secondary" onClick={handleView}>View Closure Record</button>
          </div>
        </form>
        {msg   && <div className="alert-success mt-3">{msg}</div>}
        {error && <div className="alert-error mt-3">{error}</div>}
      </div>

      {result && (
        <div className="card">
          <h2 className="section-title">Closure Details</h2>
          <dl className="grid grid-cols-2 gap-4">
            {Object.entries(result).map(([k,v])=>(
              <div key={k}>
                <dt className="text-xs text-gray-500 uppercase">{k}</dt>
                <dd className="mt-1 text-sm font-medium">{String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}
