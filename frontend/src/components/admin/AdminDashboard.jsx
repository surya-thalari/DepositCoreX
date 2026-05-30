import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const cards = [
  { to: '/admin/users',         title: 'User Management',  desc: 'Manage users and access roles',      color: 'bg-slate-600' },
  { to: '/admin/customers',     title: 'Customers',        desc: 'View all customer records',          color: 'bg-blue-600' },
  { to: '/admin/accounts',      title: 'Accounts',         desc: 'Account lookup and management',      color: 'bg-indigo-600' },
  { to: '/admin/products',      title: 'Products',         desc: 'Configure deposit products',         color: 'bg-violet-600' },
  { to: '/admin/transactions',  title: 'Transactions',     desc: 'All transactions & reversals',       color: 'bg-purple-600' },
  { to: '/admin/gl',            title: 'GL Postings',      desc: 'General ledger entries',             color: 'bg-pink-600' },
  { to: '/admin/interest',      title: 'Interest',         desc: 'Accrue and post interest',           color: 'bg-rose-600' },
  { to: '/admin/td',            title: 'TD Servicing',     desc: 'Maturity & premature closure',       color: 'bg-orange-600' },
  { to: '/admin/holds',         title: 'Holds & SI',       desc: 'Holds and standing instructions',   color: 'bg-amber-600' },
  { to: '/admin/statements',    title: 'Statements',       desc: 'Account statements',                 color: 'bg-yellow-600' },
  { to: '/admin/reports',       title: 'Reports',          desc: 'Deposit portfolio reports',          color: 'bg-lime-600' },
  { to: '/admin/notifications', title: 'Notifications',    desc: 'Send & manage notifications',        color: 'bg-green-600' },
]

export default function AdminDashboard() {
  const { auth } = useAuth()
  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">Core Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Full system access — Welcome, {auth.name}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c=>(
          <Link key={c.to} to={c.to} className="card hover:shadow-md transition-shadow group">
            <div className={`w-10 h-10 ${c.color} rounded-lg mb-4`} />
            <h3 className="font-semibold text-gray-900 group-hover:text-brand-600">{c.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
