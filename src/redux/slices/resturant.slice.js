import { createSlice } from '@reduxjs/toolkit'

const SLICE_NAME = 'restaurant'

const initialState = {
  menu: {
    isFetching: false,
    data: [],
    error: false,
  },
}

const restaurantSlice = createSlice({
  name: SLICE_NAME,
  initialState,
  reducers: {
    fetchingMenu: (state) => {
      ;((state.menu.isFetching = true), (state.menu.data = []))
      state.menu.error = false
    },
    fetchedMenu: (state, { payload }) => {
      state.menu.isFetching = false
      ;((state.menu.data = payload), (state.menu.error = false))
    },
    fetchMenuError: (state) => {
      state.menu.isFetching = false
      state.menu.data = []
      state.menu.error = true
    },
  },
})

export const { fetchingMenu, fetchedMenu, fetchMenuError } = restaurantSlice.actions
export default restaurantSlice.reducer
