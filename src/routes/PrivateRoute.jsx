import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageLoader } from '../components/FullPageLoader'
import { selectAuthStatus } from '../features/auth/authSlice'
import { PATHS } from './paths'

// Only signed-in restaurant owners get through. Others go to the login page, which
// sends them back here (location.state.from) after they sign in.
export function PrivateRoute() {
  const status = useSelector(selectAuthStatus)
  const location = useLocation()

  if (status === 'idle' || status === 'checking') return <FullPageLoader />
  if (status !== 'authenticated') {
    return <Navigate to={PATHS.LOGIN} replace state={{ from: location }} />
  }
  return <Outlet />
}
