import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getAccountsByCustomerId } from '../../services/accountService'
import { getTransactionsByAccount } from '../../services/transactionService'
import api from '../../services/api'
import LoadingSpinner from '../common/LoadingSpinner'

export default function MyTransactions() {
  const { auth } = useAuth()
  const [accounts, setAccounts]   = useState([])
  const [rows, setRows]           = useState([])
  const [selectedAcc, setSelectedAcc] = useState('all')
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError('')
      try {
        // Step 1: get customer
        const customer = await api.get(`/v1/customer-reference/by-userid/${auth.userId}`).then(r => r.data)
        // Step 2: get customer's accounts
        const accs = await getAccountsByCustomerId(customer.customerID)
        setAccounts(accs)
        // Step 3: fetch transactions for all accounts
        const txnFetches = accs.map(a =>
          getTransactionsByAccount(a.accountId).catch(() => [])
        )
        const results = await Promise.all(txnFetches)
        setRows(results.flat().sort((a, b) =>
          new Date(b.transactionDate) - new Date(a.transactionDate)
        ))
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load transactions')
      } finally {
        setLoading(false) }
    }
    load()
  }, [auth.userId])

  // Filter by selected account
  const filtered = selectedAcc === 'all'
    ? rows
    : rows.filter(t => String(t.accountId) === String(selectedAcc))

  if (loading) return <div className="py-8"><LoadingSpinner /></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">My Transactions</h1>
        <span className="text-sm text-gray-500">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {/* Account filter */}
      {accounts.length > 0 && (
        <div className="card mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium text-gray-600">Filter by account:</span>
            <button
              onClick={() => setSelectedAcc('all')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                selectedAcc === 'all'
                  ? 'bg-brand-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Accounts
            </button>
            {accounts.map(a => (
              <button
                key={a.accountId}
                onClick={() => setSelectedAcc(String(a.accountId))}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  selectedAcc === String(a.accountId)
                    ? 'bg-brand-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {a.category} — {a.accountNumber}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 && !error && (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">💳</p>
          <p className="font-medium text-gray-600">No transactions found</p>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                {['Txn ID', 'Account', 'Type', 'Amount', 'Narrative', 'Date', 'Status'].map(h => (
                  <th key={h} className="th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(t => (
                <tr key={t.txnId} className="tr-hover">
                  <td className="td font-mono text-xs">{t.txnId}</td>
                  <td className="td font-mono text-xs">{t.accountId}</td>
                  <td className="td">
                    <span className={t.txnType === 'CREDIT' ? 'badge-green' : 'badge-red'}>
                      {t.txnType}
                    </span>
                  </td>
                  <td className="td font-semibold">
                    <span className={t.txnType === 'CREDIT' ? 'text-green-700' : 'text-red-700'}>
                      {t.txnType === 'CREDIT' ? '+' : '−'}
                      {parseFloat(t.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </td>
                  <td className="td text-gray-500 text-xs max-w-xs truncate">{t.narrative || '—'}</td>
                  <td className="td text-xs">{t.txnDate?.substring(0, 16).replace('T', ' ')}</td>
                  <td className="td">
                    <span className={t.status === 'REVERSED' ? 'badge-red' : 'badge-green'}>
                      {t.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
