import { useEffect, useState } from 'react'
import { generateReport, getAllReports } from '../../services/statementService'
import LoadingSpinner from '../common/LoadingSpinner'

const SCOPES = [
  { value: 'ALL',     label: 'All Deposits' },
  { value: 'CASA',    label: 'CASA Accounts' },
  { value: 'FD',      label: 'Fixed Deposits' },
  { value: 'MONTHLY', label: 'Monthly Activity' },
]

export default function ReportsPage() {
  const [reports, setReports]       = useState([])
  const [scope, setScope]           = useState('ALL')
  const [loading, setLoading]       = useState(true)
  const [genLoading, setGenLoading] = useState(false)
  const [msg, setMsg]               = useState('')
  const [error, setError]           = useState('')
  const [expanded, setExpanded]     = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    try { setReports(await getAllReports()) }
    catch { setError('Failed to load reports') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const handleGenerate = async (e) => {
    e.preventDefault(); setGenLoading(true); setMsg(''); setError('')
    try {
      const r = await generateReport(scope)
      setMsg(`Report #${r.reportId} generated for scope: ${scope}`)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate')
    } finally { setGenLoading(false) }
  }

  // Bug 2 — parse metrics JSON to get real data
  const parseMetrics = (json) => {
    try { return JSON.parse(json) } catch { return {} }
  }

  return (
    <div>
      <h1 className="page-title mb-6">Deposit Reports</h1>

      <div className="card mb-6">
        <h2 className="section-title">Generate Report</h2>
        <form onSubmit={handleGenerate} className="flex gap-3 items-end flex-wrap">
          <div>
            <label className="label">Report Scope</label>
            <select className="input" value={scope} onChange={e => setScope(e.target.value)}>
              {SCOPES.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <button className="btn-primary" type="submit" disabled={genLoading}>
            {genLoading ? 'Generating…' : 'Generate Report'}
          </button>
        </form>
        {msg   && <div className="alert-success mt-3">{msg}</div>}
        {error && <div className="alert-error mt-3">{error}</div>}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title mb-0">Report History</h2>
          <button className="btn-secondary text-sm" onClick={fetchAll}>Refresh</button>
        </div>
        {loading ? <LoadingSpinner /> : (
          <>
            {reports.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                <p className="text-3xl mb-2">📊</p>
                <p>No reports generated yet</p>
              </div>
            )}
            <div className="space-y-3">
              {reports.map(r => {
                const m      = parseMetrics(r.metrics)
                const isOpen = expanded === r.reportId
                return (
                  <div key={r.reportId} className="border border-gray-200 rounded-xl overflow-hidden">
                    {/* Header */}
                    <div
                      className="flex items-center justify-between px-5 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100"
                      onClick={() => setExpanded(isOpen ? null : r.reportId)}>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="font-semibold text-gray-800">#{r.reportId}</span>
                        <span className="badge-blue">{r.scope}</span>
                        {/* Bug 1 — use generatedDate not generatedAt */}
                        <span className="text-gray-400 text-xs">
                          {r.generatedDate?.substring(0, 16).replace('T', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        {/* Bug 2 — read from parsed metrics */}
                        <span className="text-gray-600">
                          Accounts: <strong>{m.totalAccounts ?? '—'}</strong>
                        </span>
                        <span className="text-gray-600">
                          Balance: <strong>
                            {m.totalBalance != null
                              ? parseFloat(m.totalBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })
                              : '—'}
                          </strong>
                        </span>
                        <span className="text-gray-400">{isOpen ? '▲' : '▼'}</span>
                      </div>
                    </div>

                    {/* Expanded metrics */}
                    {isOpen && (
                      <div className="px-5 py-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          {Object.entries(m)
                            .filter(([k]) => !['scope','generatedAt'].includes(k))
                            .map(([k, v]) => (
                              <div key={k} className="bg-gray-50 rounded-lg p-3">
                                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                                  {k.replace(/([A-Z])/g, ' $1').trim()}
                                </div>
                                <div className="font-semibold text-gray-800 text-sm break-all">
                                  {typeof v === 'number'
                                    ? v.toLocaleString('en-IN', { minimumFractionDigits: 2 })
                                    : String(v)}
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
