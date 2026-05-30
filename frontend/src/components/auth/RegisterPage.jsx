import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signup } from '../../services/authService'

const INIT = { name: '', email: '', phone: '', password: '', confirmPassword: '' }

export default function RegisterPage() {
  const [form, setForm]   = useState(INIT)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      await signup({
        name:     form.name,
        email:    form.email,
        phone:    form.phone,
        password: form.password,
      })
      setSuccess('Account created successfully! Redirecting to login…')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">DepositCoreX</h1>
          <p className="text-brand-100 mt-1 text-sm">Core Banking Deposits Platform</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Create your account</h2>
          <p className="text-sm text-gray-500 mb-6">
            Self-registration creates a <span className="font-medium text-brand-600">Customer</span> account.
            Staff accounts are created by the Core Admin.
          </p>

          {success ? (
            <div className="alert-success text-center py-4">
              <p className="font-medium">{success}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Full Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <label className="label">Email</label>
                <input
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div>
                <label className="label">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
                <input
                  className="input"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                  placeholder="+1 555 000 0000"
                />
              </div>
              <div>
                <label className="label">Password</label>
                <input
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input
                  type="password"
                  className="input"
                  value={form.confirmPassword}
                  onChange={e => set('confirmPassword', e.target.value)}
                  placeholder="Re-enter password"
                  required
                />
              </div>

              {/* Role badge — locked to CUSTOMER for self-registration */}
              <div className="flex items-center gap-2 p-3 bg-brand-50 rounded-lg border border-brand-200">
                <span className="text-sm text-gray-600">Account type:</span>
                <span className="badge-blue">CUSTOMER</span>
              </div>

              {error && <div className="alert-error">{error}</div>}

              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
