import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

function RequireAuth() {
    const { user } = useAuth()
    return user ? <Outlet /> : <Navigate to="/login" replace />
}

export default RequireAuth
