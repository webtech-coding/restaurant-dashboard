import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../redux/slices/auth.slice'
import restaurant from './../redux/slices/resturant.slice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    restaurant,
  },
})
