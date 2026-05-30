import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV = {
  CUSTOMER: [
    { to: '/customer',              label: 'Dashboard' },
    { to: '/customer/accounts',     label: 'My Accounts' },
    { to: '/customer/transactions', label: 'Transactions' },
    { to: '/customer/statements',   label: 'Statements' },
    { to: '/customer/notifications',label: 'Notifications' },
  ],
  BRANCH_OFFICER: [
    { to: '/branch',                label: 'Dashboard' },
    { to: '/branch/onboard',        label: 'Onboard Customer' },
    { to: '/branch/open-account',   label: 'Open Account' },
    { to: '/branch/transaction',    label: 'Post Transaction' },
    { to: '/branch/holds',          label: 'Holds & SI' },
    { to: '/branch/td-closure',     label: 'TD Premature Closure' },
  ],
  OPERATIONS_OFFICER: [
    { to: '/operations',            label: 'Dashboard' },
    { to: '/operations/transactions',label: 'All Transactions' },
    { to: '/operations/gl',         label: 'GL Postings' },
    { to: '/operations/interest',   label: 'Interest' },
    { to: '/operations/td',         label: 'TD Maturity' },
    { to: '/operations/holds',      label: 'Holds & SI' },
    { to: '/operations/statements', label: 'Statements' },
    { to: '/operations/reports',    label: 'Reports' },
    { to: '/operations/notifications', label: 'Notifications' },
  ],
  FINANCE_ANALYST: [
    { to: '/finance',               label: 'Dashboard' },
    { to: '/finance/transactions',  label: 'Transactions' },
    { to: '/finance/gl',            label: 'GL Postings' },
    { to: '/finance/interest',      label: 'Interest' },
    { to: '/finance/statements',    label: 'Statements' },
    { to: '/finance/reports',       label: 'Reports' },
    { to: '/finance/products',      label: 'Products' },
  ],
  CORE_ADMIN: [
    { to: '/admin',                 label: 'Dashboard' },
    { to: '/admin/users',           label: 'User Management' },
    { to: '/admin/customers',       label: 'Customers' },
    { to: '/admin/accounts',        label: 'Accounts' },
    { to: '/admin/products',        label: 'Products' },
    { to: '/admin/transactions',    label: 'Transactions' },
    { to: '/admin/gl',              label: 'GL Postings' },
    { to: '/admin/interest',        label: 'Interest' },
    { to: '/admin/td',              label: 'TD Servicing' },
    { to: '/admin/holds',           label: 'Holds & SI' },
    { to: '/admin/statements',      label: 'Statements' },
    { to: '/admin/reports',         label: 'Reports' },
    { to: '/admin/notifications',   label: 'Notifications' },
  ],
}

const ROLE_LABEL = {
  CUSTOMER:          'Customer',
  BRANCH_OFFICER:    'Branch Officer',
  OPERATIONS_OFFICER:'Operations Officer',
  FINANCE_ANALYST:   'Finance Analyst',
  CORE_ADMIN:        'Core Admin',
}

export default function Sidebar() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()
  const items = NAV[auth?.role] || []

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside className="w-64 min-h-screen bg-brand-900 flex flex-col">
      <div className="px-6 py-5 border-b border-white/10">
        <h1 className="text-white font-bold text-lg leading-tight">DepositCoreX</h1>
        <p className="text-brand-100 text-xs mt-0.5">Core Banking Platform</p>
      </div>

      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-white text-sm font-medium truncate">{auth?.name}</p>
        <span className="inline-block mt-1 text-xs bg-brand-600 text-white px-2 py-0.5 rounded-full">
          {ROLE_LABEL[auth?.role] || auth?.role}
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {items.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to.split('/').length === 2}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-brand-600 text-white font-medium'
                  : 'text-brand-100 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <button onClick={handleLogout} className="w-full text-left text-sm text-red-400 hover:text-white hover:bg-red-600/30 transition-colors px-3 py-2 rounded-lg font-medium">
          ⏻ Sign out
        </button>
      </div>
    </aside>
  )
}
