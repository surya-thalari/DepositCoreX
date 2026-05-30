import { useState, useEffect } from 'react'
import { createCasaAccount, createTermDeposit } from '../../services/accountService'
import { getAllProducts } from '../../services/productService'

const CASA_INIT = { cifNumber: '', productId: '', category: 'SAVINGS', currency: 'INR' }
const TD_INIT   = { cifNumber: '', productId: '', principalAmount: '', tenureMonths: '', currency: 'INR', payoutMode: 'CreditAccount', rate: '' }

export default function OpenAccount() {
  const [tab, setTab]         = useState('CASA')
  const [casa, setCasa]       = useState(CASA_INIT)
  const [td, setTd]           = useState(TD_INIT)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [msg, setMsg]         = useState('')
  const [error, setError]     = useState('')

  useEffect(() => {
    getAllProducts().then(data => {
      setProducts(data)
    }).catch(() => {})
  }, [])

  const setC = (k, v) => setCasa(f => ({ ...f, [k]: v }))
  const setT = (k, v) => setTd(f => ({ ...f, [k]: v }))

  // Handle both 'category' and 'Category' field names from backend
  const getCategory = (p) => (p.category || p.Category || '').toUpperCase()
  const getProductId = (p) => p.productID ?? p.ProductID ?? p.productId
  const getProductName = (p) => p.productName || p.ProductName || ''

  const casaProducts = products.filter(p => ['SAVINGS', 'CURRENT'].includes(getCategory(p)))
  const tdProducts   = products.filter(p => ['FD', 'RD'].includes(getCategory(p)))

  // Fallback: if filtered list is empty show all products
  const casaOpts = casaProducts.length > 0 ? casaProducts : products
  const tdOpts   = tdProducts.length   > 0 ? tdProducts   : products

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setMsg(''); setError('')
    try {
      let r
      if (tab === 'CASA') {
        r = await createCasaAccount({ ...casa, productId: parseInt(casa.productId) })
      } else {
        r = await createTermDeposit({
          ...td,
          productId:       parseInt(td.productId),
          principalAmount: parseFloat(td.principalAmount),
          tenureMonths:    parseInt(td.tenureMonths),
          rate:            td.rate ? parseFloat(td.rate) : undefined,
        })
      }
      setMsg(`✓ Account created — ID: ${r.accountId}, Number: ${r.accountNumber}`)
      tab === 'CASA' ? setCasa(CASA_INIT) : setTd(TD_INIT)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account')
    } finally { setLoading(false) }
  }

  return (
    <div>
      <h1 className="page-title mb-6">Open Account</h1>
      <div className="card">
        <div className="flex gap-2 mb-6">
          {[['CASA', 'CASA Account'], ['TD', 'Term Deposit']].map(([val, label]) => (
            <button key={val}
              onClick={() => { setTab(val); setMsg(''); setError('') }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === val ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tab === 'CASA' ? (
            <>
              <div>
                <label className="label">CIF Number *</label>
                <input className="input" value={casa.cifNumber}
                  onChange={e => setC('cifNumber', e.target.value)}
                  placeholder="e.g. CIF001" required />
                <p className="text-xs text-gray-400 mt-1">Customer must have VERIFIED KYC</p>
              </div>
              <div>
                <label className="label">Product *</label>
                <select className="input" value={casa.productId}
                  onChange={e => setC('productId', e.target.value)} required>
                  <option value="">— Select Product —</option>
                  {casaOpts.map(p => (
                    <option key={getProductId(p)} value={getProductId(p)}>
                      {getProductName(p)} ({getCategory(p)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Account Category</label>
                <select className="input" value={casa.category}
                  onChange={e => setC('category', e.target.value)}>
                  <option value="SAVINGS">Savings Account (SA)</option>
                  <option value="CURRENT">Current Account (CA)</option>
                </select>
              </div>
              <div>
                <label className="label">Currency</label>
                <select className="input" value={casa.currency}
                  onChange={e => setC('currency', e.target.value)}>
                  <option value="INR">INR — Indian Rupee</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="label">CIF Number *</label>
                <input className="input" value={td.cifNumber}
                  onChange={e => setT('cifNumber', e.target.value)}
                  placeholder="e.g. CIF001" required />
              </div>
              <div>
                <label className="label">Product *</label>
                <select className="input" value={td.productId}
                  onChange={e => setT('productId', e.target.value)} required>
                  <option value="">— Select Product —</option>
                  {tdOpts.map(p => (
                    <option key={getProductId(p)} value={getProductId(p)}>
                      {getProductName(p)} ({getCategory(p)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Principal Amount (₹) *</label>
                <input className="input" type="number" step="0.01" min="0"
                  value={td.principalAmount}
                  onChange={e => setT('principalAmount', e.target.value)}
                  placeholder="e.g. 50000" required />
              </div>
              <div>
                <label className="label">Tenure (months) *</label>
                <input className="input" type="number" min="1"
                  value={td.tenureMonths}
                  onChange={e => setT('tenureMonths', e.target.value)}
                  placeholder="e.g. 12" required />
              </div>
              <div>
                <label className="label">
                  Interest Rate %
                  <span className="text-gray-400 text-xs font-normal ml-1">(optional)</span>
                </label>
                <input className="input" type="number" step="0.01"
                  value={td.rate}
                  onChange={e => setT('rate', e.target.value)}
                  placeholder="Leave blank to use product rate" />
              </div>
              <div>
                <label className="label">Currency</label>
                <select className="input" value={td.currency}
                  onChange={e => setT('currency', e.target.value)}>
                  <option value="INR">INR — Indian Rupee</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                </select>
              </div>
              <div>
                <label className="label">Payout Mode</label>
                <select className="input" value={td.payoutMode}
                  onChange={e => setT('payoutMode', e.target.value)}>
                  <option value="CreditAccount">Credit to Account</option>
                  <option value="Transfer">Transfer</option>
                </select>
              </div>
            </>
          )}
          <div className="sm:col-span-2">
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Creating…' : `Open ${tab === 'CASA' ? 'CASA' : 'Term Deposit'} Account`}
            </button>
          </div>
        </form>
        {msg   && <div className="alert-success mt-4">{msg}</div>}
        {error && <div className="alert-error mt-4">{error}</div>}
      </div>
    </div>
  )
}
