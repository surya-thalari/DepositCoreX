import { useEffect, useState } from 'react'
import { getAllGLPostings, getGLByTransaction } from '../../services/transactionService'
import LoadingSpinner from '../common/LoadingSpinner'

export default function GLPostings() {
  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(true)
  const [txnId, setTxnId]     = useState('')
  const [error, setError]     = useState('')

  useEffect(() => {
    loadAll()
  }, [])

  const loadAll = async () => {
    setLoading(true); setError(''); setTxnId('')
    try { setRows(await getAllGLPostings()) }
    catch { setError('Failed to load GL postings') }
    finally { setLoading(false) }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!txnId) return
    setLoading(true); setError('')
    try { setRows(await getGLByTransaction(txnId)) }
    catch { setError('No postings found for transaction #' + txnId) }
    finally { setLoading(false) }
  }

  // ── Summary calculations ──
  const totalDebit  = rows
    .filter(g => (g.entryType || '').toUpperCase() === 'DEBIT')
    .reduce((sum, g) => sum + parseFloat(g.amount || 0), 0)

  const totalCredit = rows
    .filter(g => (g.entryType || '').toUpperCase() === 'CREDIT')
    .reduce((sum, g) => sum + parseFloat(g.amount || 0), 0)

  const netBalance  = totalCredit - totalDebit

  const fmt = (n) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  return (
    <div>
      <h1 className="page-title mb-6">GL Postings</h1>

      {/* Search */}
      <div className="card mb-6">
        <form onSubmit={handleSearch} className="flex gap-3 items-end flex-wrap">
          <div className="flex-1">
            <label className="label">Filter by Transaction ID</label>
            <input className="input" value={txnId}
              onChange={e => setTxnId(e.target.value)} placeholder="e.g. 5" />
          </div>
          <button className="btn-primary" type="submit" disabled={!txnId}>Search</button>
          <button type="button" className="btn-secondary" onClick={loadAll}>Show All</button>
        </form>
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {loading ? <LoadingSpinner /> : (
        <>
          {/* ── Summary Cards ── */}
          <div className="grid-4 mb-6">
            <div className="card" style={{ borderTop: '3px solid var(--success)' }}>
              <div className="stat-label">Total Credits</div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                + {fmt(totalCredit)}
              </div>
              <div className="stat-sub">{rows.filter(g => (g.entryType||'').toUpperCase() === 'CREDIT').length} entries</div>
            </div>

            <div className="card" style={{ borderTop: '3px solid var(--danger)' }}>
              <div className="stat-label">Total Debits</div>
              <div className="stat-value" style={{ color: 'var(--danger)' }}>
                − {fmt(totalDebit)}
              </div>
              <div className="stat-sub">{rows.filter(g => (g.entryType||'').toUpperCase() === 'DEBIT').length} entries</div>
            </div>

            <div className="card" style={{ borderTop: `3px solid ${netBalance >= 0 ? 'var(--success)' : 'var(--danger)'}` }}>
              <div className="stat-label">Net Balance</div>
              <div className="stat-value" style={{ color: netBalance >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {netBalance >= 0 ? '+' : ''}{fmt(netBalance)}
              </div>
              <div className="stat-sub">Credits − Debits</div>
            </div>

            <div className="card" style={{ borderTop: '3px solid var(--info)' }}>
              <div className="stat-label">Total Entries</div>
              <div className="stat-value">{rows.length}</div>
              <div className="stat-sub">
                {txnId ? `Txn #${txnId}` : 'All transactions'}
              </div>
            </div>
          </div>

          {/* ── GL Ledger Table ── */}
          <div className="card">
            <div className="card-title">
              {txnId ? `GL Entries — Transaction #${txnId}` : 'General Ledger — All Entries'}
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    {['GL ID', 'Txn ID', 'Account', 'GL Account', 'DR/CR', 'Amount', 'Date'].map(h => (
                      <th key={h} className="th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={7} className="td text-center text-gray-400 py-8">
                        No GL postings found
                      </td>
                    </tr>
                  )}
                  {rows.map(g => (
                    <tr key={g.glId} className="tr-hover">
                      <td className="td font-mono text-xs">{g.glId}</td>
                      <td className="td font-mono text-xs">{g.transactionId}</td>
                      <td className="td font-mono text-xs">{g.accountId}</td>
                      <td className="td text-xs text-gray-500">{g.glAccount || '—'}</td>
                      <td className="td">
                        <span className={(g.entryType || '').toUpperCase() === 'CREDIT' ? 'badge-green' : 'badge-red'}>
                          {g.entryType}
                        </span>
                      </td>
                      <td className="td font-semibold">
                        <span className={(g.entryType || '').toUpperCase() === 'CREDIT' ? 'text-green-700' : 'text-red-700'}>
                          {(g.entryType || '').toUpperCase() === 'CREDIT' ? '+' : '−'}
                          {fmt(parseFloat(g.amount || 0))}
                        </span>
                      </td>
                      <td className="td text-xs">{g.postingDate?.substring(0, 16).replace('T', ' ')}</td>
                    </tr>
                  ))}
                </tbody>
                {/* Running totals footer */}
                {rows.length > 0 && (
                  <tfoot>
                    <tr className="bg-gray-50 font-semibold">
                      <td className="td" colSpan={4}>
                        <span className="text-xs text-gray-500 uppercase tracking-wide">
                          Totals ({rows.length} entries)
                        </span>
                      </td>
                      <td className="td">
                        <span className="badge-green text-xs">CR: {rows.filter(g => (g.entryType||'').toUpperCase() === 'CREDIT').length}</span>
                        {' '}
                        <span className="badge-red text-xs">DR: {rows.filter(g => (g.entryType||'').toUpperCase() === 'DEBIT').length}</span>
                      </td>
                      <td className="td" colSpan={2}>
                        <div className="text-green-700 text-xs">CR: +{fmt(totalCredit)}</div>
                        <div className="text-red-700 text-xs">DR: −{fmt(totalDebit)}</div>
                        <div className={`text-xs font-bold ${netBalance >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                          Net: {netBalance >= 0 ? '+' : ''}{fmt(netBalance)}
                        </div>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
