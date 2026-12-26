import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageLoader } from '../components/FullPageLoader'
import { selectAuthStatus } from '../redux/slices/auth.slice'
import { PATHS } from './paths'

// Pages for signed-out users only (login, register). A signed-in user is sent on to
// the page they originally asked for, or the dashboard.
export function PublicRoute() {
  const status = useSelector(selectAuthStatus)
  const location = useLocation()

  if (status === 'idle' || status === 'checking') return <FullPageLoader />
  if (status === 'authenticated') {
    return <Navigate to={location.state?.from?.pathname || PATHS.DASHBOARD} replace />
  }
  return <Outlet />
}
