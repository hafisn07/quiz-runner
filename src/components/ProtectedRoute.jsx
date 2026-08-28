import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Frontend's version of backend auth middleware: no token, no access.
export default function ProtectedRoute({ children }) {
  const { token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return children
}
