import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getNotificationsByUser, markAsRead } from '../../services/notificationService'
import LoadingSpinner from '../common/LoadingSpinner'

const categoryColor = (cat) => {
  if (cat === 'Balance')  return 'badge-blue'
  if (cat === 'Interest') return 'badge-green'
  if (cat === 'Maturity') return 'badge-yellow'
  if (cat === 'SI')       return 'badge-red'
  return 'badge-gray'
}

const categoryIcon = (cat) => {
  if (cat === 'Balance')  return '💰'
  if (cat === 'Interest') return '📈'
  if (cat === 'Maturity') return '📅'
  if (cat === 'SI')       return '🔄'
  return '🔔'
}

export default function MyNotifications() {
  const { auth } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [filter, setFilter]               = useState('ALL')
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState('')

  const fetchAll = async () => {
    setLoading(true)
    try {
      setNotifications(await getNotificationsByUser(auth.userId))
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [auth.userId])

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id)
      setNotifications(n => n.map(x =>
        x.notificationId === id ? { ...x, status: 'READ' } : x
      ))
    } catch { /* silent */ }
  }

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => n.status !== 'READ')
    for (const n of unread) {
      try { await markAsRead(n.notificationId) } catch { /* silent */ }
    }
    setNotifications(all => all.map(n => ({ ...n, status: 'READ' })))
  }

  const filtered = filter === 'ALL'
    ? notifications
    : filter === 'UNREAD'
    ? notifications.filter(n => n.status !== 'READ')
    : notifications.filter(n => n.status === 'READ')

  const unreadCount = notifications.filter(n => n.status !== 'READ').length

  if (loading) return <div className="py-8"><LoadingSpinner /></div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-brand-600 mt-1 font-medium">
              {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button className="btn-secondary text-sm" onClick={handleMarkAllRead}>
            Mark all as read
          </button>
        )}
      </div>

      {error && <div className="alert-error mb-4">{error}</div>}

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {[['ALL', 'All'], ['UNREAD', 'Unread'], ['READ', 'Read']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === val
                ? 'bg-brand-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}>
            {label}
            {val === 'UNREAD' && unreadCount > 0 && (
              <span className="ml-1.5 bg-white text-brand-600 text-xs font-bold px-1.5 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && !error && (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">🔔</p>
          <p className="font-medium text-gray-600">
            {filter === 'UNREAD' ? 'No unread notifications' : 'No notifications'}
          </p>
        </div>
      )}

      {/* Notification cards */}
      <div className="space-y-3">
        {filtered.map(n => {
          const isUnread = n.status !== 'READ'
          return (
            <div key={n.notificationId}
              className={`card flex items-start justify-between gap-4 transition-colors ${
                isUnread ? 'border-l-4 border-l-brand-500 bg-brand-50' : ''
              }`}>
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 ${
                  isUnread ? 'bg-brand-100' : 'bg-gray-100'
                }`}>
                  {categoryIcon(n.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${isUnread ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className={categoryColor(n.category)}>{n.category}</span>
                    {n.channel && (
                      <span className="text-xs text-gray-400">{n.channel}</span>
                    )}
                    <span className="text-xs text-gray-400">
                      {n.createdDate?.substring(0, 16).replace('T', ' ')}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={n.status === 'READ' ? 'badge-gray' : 'badge-blue'}>
                  {n.status}
                </span>
                {isUnread && (
                  <button
                    className="btn-secondary text-xs py-1 px-2"
                    onClick={() => handleMarkRead(n.notificationId)}>
                    Mark read
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
