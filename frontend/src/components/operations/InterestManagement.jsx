import { useState } from 'react'
import { accrueInterest, postInterest } from '../../services/interestService'

export default function InterestManagement() {
  const [tab, setTab] = useState('accrue')

  const [accrueForm, setAccrueForm] = useState({ accountId: '', periodStart: '', periodEnd: '' })
  const [postForm, setPostForm]     = useState({ accountId: '', postingType: 'CASA' })

  const [loading, setLoading] = useState(false)
  const [msg, setMsg]         = useState('')
  const [error, setError]     = useState('')
  const [result, setResult]   = useState(null)

  const reset = () => { setMsg(''); setError(''); setResult(null) }

  const handleAccrue = async (e) => {
    e.preventDefault(); setLoading(true); reset()
    try {
      const r = await accrueInterest({ ...accrueForm, accountId: parseInt(accrueForm.accountId) })
      setResult(r)
      setMsg(`Accrual created — Interest: ${parseFloat(r.interestAmount).toFixed(2)}`)
    } catch (err) { setError(err.response?.data?.message || 'Accrual failed') }
    finally { setLoading(false) }
  }

  const handlePost = async (e) => {
    e.preventDefault(); setLoading(true); reset()
    try {
      const r = await postInterest(postForm.accountId, postForm.postingType)
      setResult(r)
      setMsg(`${r.postedCount} accrual(s) posted — Total: ${parseFloat(r.interestAmount).toFixed(2)}`)
    } catch (err) { setError(err.response?.data?.message || 'Posting failed') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title mb-6">Interest Management</h1>
      <div className="flex gap-2 mb-6">
        {[['accrue','Accrue Interest'],['post','Post Interest']].map(([k,l])=>(
          <button key={k} onClick={()=>{setTab(k);reset()}}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab===k?'bg-brand-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {l}
          </button>
        ))}
      </div>

      {msg   && <div className="alert-success mb-4">{msg}</div>}
      {error && <div className="alert-error mb-4">{error}</div>}

      {tab === 'accrue' && (
        <div className="card max-w-lg">
          <h2 className="section-title">Create Accrual</h2>
          <p className="text-sm text-gray-500 mb-4">The principal is automatically fetched from the account's current balance in CASA.</p>
          <form onSubmit={handleAccrue} className="space-y-3">
            <div><label className="label">Account ID</label>
              <input className="input" type="number" value={accrueForm.accountId} onChange={e=>setAccrueForm(f=>({...f,accountId:e.target.value}))} required /></div>
            <div><label className="label">Period Start</label>
              <input type="date" className="input" value={accrueForm.periodStart} onChange={e=>setAccrueForm(f=>({...f,periodStart:e.target.value}))} required /></div>
            <div><label className="label">Period End</label>
              <input type="date" className="input" value={accrueForm.periodEnd} onChange={e=>setAccrueForm(f=>({...f,periodEnd:e.target.value}))} required /></div>
            <button className="btn-primary w-full" type="submit" disabled={loading}>{loading?'Processing…':'Accrue Interest'}</button>
          </form>
          {result && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg text-sm">
              <p>Account: <strong>{result.accountId}</strong></p>
              <p>Interest Amount: <strong>{parseFloat(result.interestAmount).toFixed(2)}</strong></p>
              <p>{result.message}</p>
            </div>
          )}
        </div>
      )}

      {tab === 'post' && (
        <div className="card max-w-lg">
          <h2 className="section-title">Post Interest</h2>
          <p className="text-sm text-gray-500 mb-4">Posts all unposted accruals for the account and credits the balance.</p>
          <form onSubmit={handlePost} className="space-y-3">
            <div><label className="label">Account ID</label>
              <input className="input" value={postForm.accountId} onChange={e=>setPostForm(f=>({...f,accountId:e.target.value}))} required /></div>
            <div><label className="label">Posting Type</label>
              <select className="input" value={postForm.postingType} onChange={e=>setPostForm(f=>({...f,postingType:e.target.value}))}>
                <option>CASA</option><option>FD</option><option>RD</option>
              </select></div>
            <button className="btn-primary w-full" type="submit" disabled={loading}>{loading?'Posting…':'Post Interest'}</button>
          </form>
          {result && (
            <div className="mt-4 p-3 bg-green-50 rounded-lg text-sm space-y-1">
              <p>Account: <strong>{result.accountId}</strong></p>
              <p>Accruals Posted: <strong>{result.postedCount}</strong></p>
              <p>Total Interest: <strong>{parseFloat(result.interestAmount).toFixed(2)}</strong></p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
