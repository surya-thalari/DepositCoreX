import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const cards = [
  { to: '/branch/onboard',    title: 'Onboard Customer',       desc: 'Sync new customer from core system',    color: 'bg-blue-500' },
  { to: '/branch/open-account', title: 'Open Account',         desc: 'Open CASA or Term Deposit account',     color: 'bg-indigo-500' },
  { to: '/branch/transaction',  title: 'Post Transaction',     desc: 'Debit / credit a customer account',     color: 'bg-violet-500' },
  { to: '/branch/holds',        title: 'Holds & SI',           desc: 'Place holds or set standing instructions', color: 'bg-pink-500' },
  { to: '/branch/td-closure',   title: 'TD Premature Closure', desc: 'Process early term deposit closure',    color: 'bg-rose-500' },
]

export default function BranchDashboard() {
  const { auth } = useAuth()
  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">Branch Officer Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome, {auth.name}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
