import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const cards = [
  { to: '/finance/transactions', title: 'Transactions',  desc: 'View all transaction records',        color: 'bg-blue-500' },
  { to: '/finance/gl',           title: 'GL Postings',   desc: 'General ledger entries',              color: 'bg-indigo-500' },
  { to: '/finance/interest',     title: 'Interest',      desc: 'Accrue and review interest',          color: 'bg-violet-500' },
  { to: '/finance/statements',   title: 'Statements',    desc: 'Account statement generation',        color: 'bg-purple-500' },
  { to: '/finance/reports',      title: 'Reports',       desc: 'Deposit portfolio reports',           color: 'bg-pink-500' },
  { to: '/finance/products',     title: 'Products',      desc: 'Configure deposit products',          color: 'bg-rose-500' },
]

export default function FinanceDashboard() {
  const { auth } = useAuth()
  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">Finance Analyst Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome, {auth.name}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
