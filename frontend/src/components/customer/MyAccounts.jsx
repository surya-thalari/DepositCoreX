import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getAccountsByCustomerId } from '../../services/accountService'
import { getTermDepositByAccountId } from '../../services/accountService'
import api from '../../services/api'
import LoadingSpinner from '../common/LoadingSpinner'

const statusBadge = (s) => {
  if (s === 'ACTIVE')  return <span className="badge-green">{s}</span>
  if (s === 'CLOSED')  return <span className="badge-red">{s}</span>
  if (s === 'DORMANT') return <span className="badge-yellow">{s}</span>
  return <span className="badge-gray">{s}</span>
}

const categoryIcon = (cat) => {
  if (cat === 'SAVINGS') return '💰'
  if (cat === 'CURRENT') return '🏦'
  if (cat === 'FD')      return '📈'
  if (cat === 'RD')      return '📅'
  return '💳'
}

export default function MyAccounts() {
  const { auth } = useAuth()
  const [accounts, setAccounts]   = useState([])
  const [tdMap, setTdMap]         = useState({})
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [expanded, setExpanded]   = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true); setError('')
      try {
        // Step 1: get customerID from userId
        console.log('Step 1: fetching customer for userId:', auth.userId)
        const customer = await api.get(`/v1/customer-reference/by-userid/${auth.userId}`).then(r => r.data)
        console.log('Step 1 result:', customer)
        // Step 2: get accounts for that customerID
        console.log('Step 2: fetching accounts for customerID:', customer.customerID)
        const data = await getAccountsByCustomerId(customer.customerID)
        console.log('Step 2 result:', data)
        setAccounts(data)
        // Auto-load TD details for FD/RD accounts
        const tdFetches = data
          .filter(a => ['FD', 'RD'].includes(a.category))
          .map(a =>
            getTermDepositByAccountId(a.accountId)
              .then(td => ({ [a.accountId]: td }))
              .catch(() => ({}))
          )
        const tdResults = await Promise.all(tdFetches)
        setTdMap(Object.assign({}, ...tdResults))
      } catch (err) {
        const status = err.response?.status
        const msg = err.response?.data?.message || ''
        if (status === 404 || msg.includes('No customer')) {
          setError('No customer profile is linked to your account yet. Please visit your branch and ask them to sync your CIF.')
        } else {
          setError(msg || 'Failed to load accounts')
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [auth.userId])

  if (loading) return <div className="py-8"><LoadingSpinner /></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">My Accounts</h1>
        <span className="text-sm text-gray-500">{accounts.length} account{accounts.length !== 1 ? 's' : ''}</span>
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {accounts.length === 0 && !error && (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🏦</p>
          <p className="font-medium text-gray-600">No accounts found</p>
          <p className="text-sm mt-1">Visit your nearest branch to open an account</p>
        </div>
      )}

      <div className="space-y-4">
        {accounts.map(acc => (
          <div key={acc.accountId} className="card">
            {/* Account header */}
            <div
              className="flex items-center justify-between cursor-pointer"
              onClick={() => setExpanded(expanded === acc.accountId ? null : acc.accountId)}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-2xl">
                  {categoryIcon(acc.category)}
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    {acc.category === 'SAVINGS' ? 'Savings Account' :
                     acc.category === 'CURRENT' ? 'Current Account' :
                     acc.category === 'FD'      ? 'Fixed Deposit'   :
                     acc.category === 'RD'      ? 'Recurring Deposit' : acc.category}
                  </div>
                  <div className="text-sm text-gray-500 font-mono">{acc.accountNumber}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-gray-900">
                  {acc.currency} {parseFloat(acc.currentBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <div className="mt-1">{statusBadge(acc.status)}</div>
              </div>
            </div>

            {/* Expanded details */}
            {expanded === acc.accountId && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <dt className="text-xs text-gray-500 uppercase tracking-wide">Account ID</dt>
                    <dd className="mt-1 text-sm font-medium">{acc.accountId}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500 uppercase tracking-wide">Category</dt>
                    <dd className="mt-1 text-sm font-medium">{acc.category}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500 uppercase tracking-wide">Currency</dt>
                    <dd className="mt-1 text-sm font-medium">{acc.currency}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500 uppercase tracking-wide">Opened On</dt>
                    <dd className="mt-1 text-sm font-medium">{acc.openDate}</dd>
                  </div>
                </dl>

                {/* TD details if FD/RD */}
                {tdMap[acc.accountId] && (
                  <div className="mt-4 p-4 bg-brand-50 rounded-lg border border-brand-200">
                    <div className="text-xs font-semibold text-brand-700 uppercase tracking-wide mb-3">
                      Term Deposit Details
                    </div>
                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        ['Principal',     `${acc.currency} ${parseFloat(tdMap[acc.accountId].principalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
                        ['Rate',          `${tdMap[acc.accountId].rate}%`],
                        ['Tenure',        `${tdMap[acc.accountId].tenureMonths} months`],
                        ['Start Date',    tdMap[acc.accountId].startDate],
                        ['Maturity Date', tdMap[acc.accountId].maturityDate],
                        ['Payout Mode',   tdMap[acc.accountId].payoutMode],
                        ['TD Status',     tdMap[acc.accountId].status],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-xs text-gray-500 uppercase tracking-wide">{label}</dt>
                          <dd className="mt-1 text-sm font-medium">{value ?? '—'}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
