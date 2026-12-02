import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { Role } from '../types'
import { useAuth } from './AuthContext'

interface ProtectedRouteProps {
  roles?: Role[]
  children: ReactNode
}

export default function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }
  return children
}
