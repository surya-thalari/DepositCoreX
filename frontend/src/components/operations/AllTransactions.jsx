import { useEffect, useState } from 'react'
import { getAllTransactions, reverseTransaction } from '../../services/transactionService'
import LoadingSpinner from '../common/LoadingSpinner'

export default function AllTransactions() {
  const [rows, setRows]       = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg]         = useState('')
  const [error, setError]     = useState('')

  const fetchAll = async () => {
    setLoading(true)
    try { setRows(await getAllTransactions()) }
    catch { setError('Failed to load transactions') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  const handleReverse = async (id) => {
    setMsg(''); setError('')
    try {
      await reverseTransaction(id)
      setMsg(`Transaction #${id} reversed`)
      fetchAll()
    } catch (err) { setError(err.response?.data?.message || 'Reversal failed') }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">All Transactions</h1>
        <button className="btn-secondary" onClick={fetchAll}>Refresh</button>
      </div>
      {msg   && <div className="alert-success mb-4">{msg}</div>}
      {error && <div className="alert-error mb-4">{error}</div>}
      {loading ? <LoadingSpinner /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr>
              {['ID','Account','Type','Amount','Currency','Date','Status','Action'].map(h=><th key={h} className="th">{h}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map(t=>(
                <tr key={t.txnId} className="tr-hover">
                  <td className="td">{t.txnId}</td>
                  <td className="td">{t.accountId}</td>
                  <td className="td">{t.txnType}</td>
                  <td className="td font-medium">{parseFloat(t.amount).toFixed(2)}</td>
                  <td className="td">{t.narrative || '—'}</td>
                  <td className="td">{t.txnDate?.substring(0,10)}</td>
                  <td className="td"><span className={t.status==='REVERSED'?'badge-red':'badge-green'}>{t.status}</span></td>
                  <td className="td">
                    {t.status !== 'REVERSED' && (
                      <button className="text-xs text-red-600 hover:underline"
                        onClick={() => { if(window.confirm(`Reverse transaction #${t.txnId}?`)) handleReverse(t.txnId) }}>
                        Reverse
                      </button>
                    )}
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
