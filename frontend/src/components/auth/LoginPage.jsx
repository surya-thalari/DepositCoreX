import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { login as loginAPI } from '../../services/authService'

const ROLE_HOME = {
  CUSTOMER:           '/customer',
  BRANCH_OFFICER:     '/branch',
  OPERATIONS_OFFICER: '/operations',
  FINANCE_ANALYST:    '/finance',
  CORE_ADMIN:         '/admin',
}

const DEMO_CREDENTIALS = {
  CUSTOMER:           { email: 'customer1@bank.com',  hint: 'Customer' },
  BRANCH_OFFICER:     { email: 'branch1@bank.com',    hint: 'Branch Officer' },
  OPERATIONS_OFFICER: { email: 'ops1@bank.com',       hint: 'Operations Officer' },
  FINANCE_ANALYST:    { email: 'finance1@bank.com',   hint: 'Finance Analyst' },
  CORE_ADMIN:         { email: 'admin@bank.com',      hint: 'Core Admin' },
}

export default function LoginPage() {
  const [email, setEmail]           = useState('')
  const [password, setPassword]     = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const handleRoleSelect = (role) => {
    setSelectedRole(role)
    setEmail(DEMO_CREDENTIALS[role].email)
    setPassword('')
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) { setError('Email and password are required'); return }
    setLoading(true); setError('')
    try {
      const data = await loginAPI(email, password)
      login(data)
      navigate(ROLE_HOME[data.role] || '/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password')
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
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Sign in to your account</h2>

          {/* Role quick-select for testing */}
          <div className="mb-6">
            <p className="label">Select role (test convenience)</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {Object.entries(DEMO_CREDENTIALS).map(([role, { hint }]) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSelect(role)}
                  className={`text-xs px-2 py-1.5 rounded-lg border font-medium transition-colors ${
                    selectedRole === role
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-brand-400'
                  }`}
                >
                  {hint}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
              />
            </div>

            {error && <div className="alert-error">{error}</div>}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-2">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            New customer?{' '}
            <Link to="/register" className="text-brand-600 font-medium hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
