import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const cards = [
  { to: '/operations/transactions', title: 'All Transactions',  desc: 'View, reverse transactions',         color: 'bg-blue-500' },
  { to: '/operations/gl',           title: 'GL Postings',       desc: 'General ledger posting records',     color: 'bg-indigo-500' },
  { to: '/operations/interest',     title: 'Interest',          desc: 'Accrue & post interest',             color: 'bg-violet-500' },
  { to: '/operations/td',           title: 'TD Maturity',       desc: 'Process term deposit maturity',      color: 'bg-purple-500' },
  { to: '/operations/holds',        title: 'Holds & SI',        desc: 'Manage holds and standing instructions', color: 'bg-pink-500' },
  { to: '/operations/statements',   title: 'Statements',        desc: 'Account statements',                 color: 'bg-rose-500' },
  { to: '/operations/reports',      title: 'Reports',           desc: 'Generate deposit reports',           color: 'bg-orange-500' },
  { to: '/operations/notifications',title: 'Notifications',     desc: 'Send & manage notifications',        color: 'bg-amber-500' },
]

export default function OperationsDashboard() {
  const { auth } = useAuth()
  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">Operations Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome, {auth.name}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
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
