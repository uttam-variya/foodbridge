import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import Loading from './ui/Loading.jsx'
import PendingApproval from './PendingApproval.jsx'

const ROLE_HOME = { admin: '/admin', donor: '/donor', ngo: '/ngo', volunteer: '/volunteer' }

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loading label="Checking your session…" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    // Wrong panel for this role — send them to their own home.
    return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />
  }

  // NGOs must be approved by an admin before using the panel.
  if (user.role === 'ngo' && user.status === 'pending') {
    return <PendingApproval />
  }

  return children
}
