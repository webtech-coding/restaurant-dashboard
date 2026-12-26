import { createBrowserRouter } from 'react-router'
import { AuthLayout } from '../layouts/AuthLayout'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { DashboardPage } from '../pages/DashboardPage'
import MenuPage from './../pages/MenuPage'
import OrdersPage from '../pages/OrdersPage'
import { LoginPage } from '../pages/LoginPage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { RegisterPage } from '../pages/RegisterPage'
import { PATHS } from './paths'
import { PrivateRoute } from './PrivateRoute'
import { PublicRoute } from './PublicRoute'

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: PATHS.LOGIN, element: <LoginPage /> },
          { path: PATHS.REGISTER, element: <RegisterPage /> },
          { path: PATHS.REGISTER, element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <PrivateRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          {
            path: PATHS.MENUS,
            element: <MenuPage />,
          },
          {
            path: PATHS.ORDERS,
            element: <OrdersPage />,
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
