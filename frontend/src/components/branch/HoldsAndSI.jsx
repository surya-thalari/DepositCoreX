import { useState } from 'react'
import { placeHold, releaseHold, getAvailableBalance, createStandingInstruction } from '../../services/holdService'

export default function HoldsAndSI() {
  const [tab, setTab] = useState('hold')

  // Hold state
  const [holdForm, setHoldForm] = useState({ accountId: '', amount: '', reason: '', type: 'HOLD' })
  const [releaseId, setReleaseId] = useState('')
  const [balanceId, setBalanceId] = useState('')
  const [balance, setBalance]     = useState(null)

  // SI state
  const [siForm, setSiForm] = useState({ fromAccId: '', toAccId: '', amount: '', frequency: 'MONTHLY' })

  const [loading, setLoading] = useState(false)
  const [msg, setMsg]         = useState('')
  const [error, setError]     = useState('')

  const reset = () => { setMsg(''); setError('') }

  const handlePlaceHold = async (e) => {
    e.preventDefault(); setLoading(true); reset()
    try {
      const r = await placeHold({ ...holdForm, amount: parseFloat(holdForm.amount) })
      setMsg(`Hold #${r.holdId} placed on account ${r.accountId}`)
      setHoldForm({ accountId: '', amount: '', reason: '', type: 'HOLD' })
    } catch (err) { setError(err.response?.data?.message || 'Failed to place hold') }
    finally { setLoading(false) }
  }

  const handleRelease = async (e) => {
    e.preventDefault(); setLoading(true); reset()
    try {
      await releaseHold(releaseId)
      setMsg(`Hold #${releaseId} released`); setReleaseId('')
    } catch (err) { setError(err.response?.data?.message || 'Failed to release') }
    finally { setLoading(false) }
  }

  const handleBalance = async (e) => {
    e.preventDefault(); reset()
    try { setBalance(await getAvailableBalance(balanceId)) }
    catch (err) { setError(err.response?.data?.message || 'Not found') }
  }

  const handleSI = async (e) => {
    e.preventDefault(); setLoading(true); reset()
    try {
      const r = await createStandingInstruction({ ...siForm, amount: parseFloat(siForm.amount) })
      setMsg(`Standing instruction #${r.siId} created`)
      setSiForm({ fromAccId: '', toAccId: '', amount: '', frequency: 'MONTHLY' })
    } catch (err) { setError(err.response?.data?.message || 'Failed to create SI') }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title mb-6">Holds &amp; Standing Instructions</h1>
      <div className="flex gap-2 mb-6">
        {[['hold','Holds'],['si','Standing Instructions']].map(([k,l])=>(
          <button key={k} onClick={()=>{setTab(k);reset()}}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab===k?'bg-brand-600 text-white':'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {l}
          </button>
        ))}
      </div>

      {msg   && <div className="alert-success mb-4">{msg}</div>}
      {error && <div className="alert-error mb-4">{error}</div>}

      {tab === 'hold' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card">
            <h2 className="section-title">Place Hold</h2>
            <form onSubmit={handlePlaceHold} className="space-y-3">
              <div><label className="label">Account ID</label><input className="input" value={holdForm.accountId} onChange={e=>setHoldForm(f=>({...f,accountId:e.target.value}))} required /></div>
              <div><label className="label">Amount</label><input className="input" type="number" step="0.01" value={holdForm.amount} onChange={e=>setHoldForm(f=>({...f,amount:e.target.value}))} required /></div>
              <div><label className="label">Reason</label><input className="input" value={holdForm.reason} onChange={e=>setHoldForm(f=>({...f,reason:e.target.value}))} /></div>
              <div><label className="label">Type</label>
                <select className="input" value={holdForm.type} onChange={e=>setHoldForm(f=>({...f,type:e.target.value}))}>
                  <option>HOLD</option><option>LIEN</option>
                </select></div>
              <button className="btn-primary w-full" disabled={loading}>Place Hold</button>
            </form>
          </div>
          <div className="card">
            <h2 className="section-title">Release Hold</h2>
            <form onSubmit={handleRelease} className="space-y-3">
              <div><label className="label">Hold ID</label><input className="input" value={releaseId} onChange={e=>setReleaseId(e.target.value)} required /></div>
              <button className="btn-danger w-full" disabled={loading}>Release</button>
            </form>
          </div>
          <div className="card">
            <h2 className="section-title">Available Balance</h2>
            <form onSubmit={handleBalance} className="space-y-3">
              <div><label className="label">Account ID</label><input className="input" value={balanceId} onChange={e=>setBalanceId(e.target.value)} required /></div>
              <button className="btn-secondary w-full">Check Balance</button>
            </form>
            {balance && <p className="mt-4 text-2xl font-bold text-brand-600">{parseFloat(balance.availableBalance).toFixed(2)}</p>}
          </div>
        </div>
      )}

      {tab === 'si' && (
        <div className="card max-w-lg">
          <h2 className="section-title">Create Standing Instruction</h2>
          <form onSubmit={handleSI} className="space-y-3">
            <div><label className="label">From Account ID</label><input className="input" value={siForm.fromAccId} onChange={e=>setSiForm(f=>({...f,fromAccId:e.target.value}))} required /></div>
            <div><label className="label">To Account ID</label><input className="input" value={siForm.toAccId} onChange={e=>setSiForm(f=>({...f,toAccId:e.target.value}))} required /></div>
            <div><label className="label">Amount</label><input className="input" type="number" step="0.01" value={siForm.amount} onChange={e=>setSiForm(f=>({...f,amount:e.target.value}))} required /></div>
            <div><label className="label">Frequency</label>
              <select className="input" value={siForm.frequency} onChange={e=>setSiForm(f=>({...f,frequency:e.target.value}))}>
                <option>DAILY</option><option>WEEKLY</option><option>MONTHLY</option>
              </select></div>
            <button className="btn-primary w-full" disabled={loading}>Create SI</button>
          </form>
        </div>
      )}
    </div>
  )
}
