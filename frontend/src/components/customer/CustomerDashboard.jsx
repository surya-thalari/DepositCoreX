import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getNotificationsByUser } from '../../services/notificationService'

export default function CustomerDashboard() {
  const { auth } = useAuth()
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    getNotificationsByUser(auth.userId)
      .then(n => setUnread(n.filter(x => x.status !== 'READ').length))
      .catch(() => {})
  }, [auth.userId])

  const cards = [
    { title: 'My Accounts',    desc: 'View account balances & details',     to: '/customer/accounts',      color: 'bg-blue-500' },
    { title: 'Transactions',   desc: 'View transaction history',            to: '/customer/transactions',  color: 'bg-indigo-500' },
    { title: 'Statements',     desc: 'Generate & download statements',      to: '/customer/statements',    color: 'bg-violet-500' },
    { title: 'Notifications',  desc: `${unread} unread notification(s)`,    to: '/customer/notifications', color: 'bg-pink-500' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="page-title">Welcome back, {auth.name}</h1>
        <p className="text-gray-500 mt-1">Here's your banking overview</p>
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
