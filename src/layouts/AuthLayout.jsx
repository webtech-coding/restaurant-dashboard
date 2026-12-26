import { Outlet } from 'react-router'
import classes from './AuthLayout.module.css'

// Split screen shared by the login and register pages: photo on the left, form on the right.
// The photo is served from public/images/login-hero.jpg.
export function AuthLayout() {
  return (
    <div className={classes.root}>
      <div className={classes.image} role="presentation" />
      <main className={classes.panel}>
        <div className={classes.content}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
