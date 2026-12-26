import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'

import { MantineProvider } from '@mantine/core'
import { Notifications, notifications } from '@mantine/notifications'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router'
import { setSessionExpiredHandler } from './api/client'
import { store } from './app/store'
import { restoreSession, sessionExpired } from './redux/slices/auth.slice'
import { router } from './routes/router'
import { theme } from './theme'

// When a token refresh fails, sign out locally. PrivateRoute then redirects to the login page.
setSessionExpiredHandler(() => {
  store.dispatch(sessionExpired())
  notifications.show({ color: 'red', message: 'Your session has expired. Please sign in again.' })
})

// Check for an existing session once, before the first render.
store.dispatch(restoreSession())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <MantineProvider theme={theme}>
        <Notifications />
        <RouterProvider router={router} />
      </MantineProvider>
    </Provider>
  </StrictMode>,
)
