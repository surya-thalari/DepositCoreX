import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getAccountsByCustomerId } from '../../services/accountService'
import { generateStatement, getStatementsByAccount } from '../../services/statementService'
import api from '../../services/api'
import LoadingSpinner from '../common/LoadingSpinner'

export default function MyStatements() {
  const { auth } = useAuth()
  const [accounts, setAccounts]       = useState([])
  const [accountId, setAccountId]     = useState('')
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd]     = useState('')
  const [statements, setStatements]   = useState(null)
  const [loading, setLoading]         = useState(true)
  const [genLoading, setGenLoading]   = useState(false)
  const [msg, setMsg]                 = useState('')
  const [error, setError]             = useState('')
  const [expanded, setExpanded]       = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        // Bug 10 — load customer's own accounts only
        const customer = await api.get(`/v1/customer-reference/by-userid/${auth.userId}`).then(r => r.data)
        const accs = await getAccountsByCustomerId(customer.customerID)
        setAccounts(accs)
        if (accs.length > 0) {
          setAccountId(String(accs[0].accountId))
          const stmts = await getStatementsByAccount(accs[0].accountId).catch(() => [])
          setStatements(stmts)
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load accounts')
      } finally { setLoading(false) }
    }
    load()
  }, [auth.userId])

  const handleAccountChange = async (id) => {
    setAccountId(id); setStatements(null); setExpanded(null)
    try { setStatements(await getStatementsByAccount(id)) }
    catch { setStatements([]) }
  }

  const handleGenerate = async (e) => {
    e.preventDefault(); setGenLoading(true); setMsg(''); setError('')
    try {
      const s = await generateStatement(accountId, periodStart, periodEnd)
      setMsg(`Statement #${s.statementId} generated successfully`)
      setStatements(await getStatementsByAccount(accountId))
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to generate statement'
      setError(typeof msg === 'string' ? msg : 'Access denied or failed to generate')
    } finally { setGenLoading(false) }
  }

  const parseSummary = (json) => {
    try { return JSON.parse(json) } catch { return null }
  }

  if (loading) return <div className="py-8"><LoadingSpinner /></div>

  return (
    <div>
      <h1 className="page-title mb-6">Statements</h1>

      {error && <div className="alert-error mb-4">{error}</div>}

      {/* Bug 10 — account selector, not free-text input */}
      {accounts.length > 0 && (
        <div className="card mb-6">
          <h2 className="section-title">Select Account</h2>
          <div className="flex gap-2 flex-wrap">
            {accounts.map(a => (
              <button key={a.accountId}
                onClick={() => handleAccountChange(String(a.accountId))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  accountId === String(a.accountId)
                    ? 'bg-brand-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}>
                {a.category} — {a.accountNumber}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Generate */}
      <div className="card mb-6">
        <h2 className="section-title">Generate Statement</h2>
        <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="label">Period Start</label>
            <input type="date" className="input" value={periodStart}
              onChange={e => setPeriodStart(e.target.value)} required />
          </div>
          <div>
            <label className="label">Period End</label>
            <input type="date" className="input" value={periodEnd}
              onChange={e => setPeriodEnd(e.target.value)} required />
          </div>
          <button className="btn-primary" type="submit" disabled={genLoading || !accountId}>
            {genLoading ? 'Generating…' : 'Generate'}
          </button>
        </form>
        {msg   && <div className="alert-success mt-3">{msg}</div>}
        {error && <div className="alert-error mt-3">{error}</div>}
      </div>

      {/* Statement history */}
      <div className="card">
        <h2 className="section-title mb-4">Statement History</h2>
        {statements === null && <LoadingSpinner />}
        {statements?.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <p className="text-3xl mb-2">📄</p>
            <p>No statements generated yet for this account</p>
          </div>
        )}
        {statements?.length > 0 && (
          <div className="space-y-3">
            {statements.map(s => {
              const summary = parseSummary(s.summaryJson)
              const isOpen  = expanded === s.statementId
              return (
                <div key={s.statementId} className="border border-gray-200 rounded-xl overflow-hidden">
                  {/* Header row — Bug 11 clickable to view detail */}
                  <div
                    className="flex items-center justify-between px-5 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100"
                    onClick={() => setExpanded(isOpen ? null : s.statementId)}>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="font-semibold text-gray-800">#{s.statementId}</span>
                      <span className="text-gray-500">{s.periodStart} → {s.periodEnd}</span>
                      {/* Bug 1 — use generatedDate not generatedAt */}
                      <span className="text-gray-400 text-xs">
                        Generated: {s.generatedDate?.substring(0, 10)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {summary && (
                        <span className="text-xs text-gray-500">
                          {summary.transactionCount ?? 0} txn(s)
                        </span>
                      )}
                      <span className="text-xs text-brand-600 font-medium">
                        {isOpen ? 'Hide ▲' : 'View ▼'}
                      </span>
                    </div>
                  </div>

                  {/* Bug 11 — Expanded statement detail with full transaction list */}
                  {isOpen && summary && (
                    <div className="px-5 py-4">
                      {/* Summary grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                        {[
                          ['Opening Balance', parseFloat(summary.openingBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })],
                          ['Total Credits',   `+ ${parseFloat(summary.totalCredit || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
                          ['Total Debits',    `− ${parseFloat(summary.totalDebit  || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
                          ['Closing Balance', parseFloat(summary.closingBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })],
                        ].map(([label, val]) => (
                          <div key={label} className="bg-gray-50 rounded-lg p-3">
                            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">{label}</div>
                            <div className="font-semibold text-gray-800 text-sm">{val}</div>
                          </div>
                        ))}
                      </div>

                      {/* Transaction list */}
                      {summary.transactions?.length > 0 ? (
                        <div className="table-wrap">
                          <table className="table">
                            <thead><tr>
                              {['Date', 'Type', 'Amount', 'Narrative', 'Balance After'].map(h =>
                                <th key={h} className="th">{h}</th>)}
                            </tr></thead>
                            <tbody className="divide-y divide-gray-100">
                              {summary.transactions.map(t => (
                                <tr key={t.txnId} className="tr-hover">
                                  <td className="td text-xs">{t.txnDate?.substring(0, 10)}</td>
                                  <td className="td">
                                    <span className={t.txnType === 'CREDIT' ? 'badge-green' : 'badge-red'}>
                                      {t.txnType}
                                    </span>
                                  </td>
                                  <td className="td font-medium">
                                    <span className={t.txnType === 'CREDIT' ? 'text-green-700' : 'text-red-700'}>
                                      {t.txnType === 'CREDIT' ? '+' : '−'}
                                      {parseFloat(t.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                    </span>
                                  </td>
                                  <td className="td text-xs text-gray-500">{t.narrative || '—'}</td>
                                  <td className="td text-xs font-mono">
                                    {parseFloat(t.balanceAfter || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400 text-center py-4">
                          No transactions in this period
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
