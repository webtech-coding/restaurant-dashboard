import { createAsyncThunk } from '@reduxjs/toolkit'
import { fetchingMenu, fetchedMenu, fetchMenuError } from '../slices/resturant.slice'
import { restaurantApi } from '../../api/restaurant.api'

const fetchedRestaurantMenu = createAsyncThunk('restaurant/menus', async (_, { dispatch }) => {
  dispatch(fetchingMenu())
  try {
    const restaurantData = await restaurantApi.getMenu('momo-house')
    dispatch(fetchedMenu(restaurantData))
  } catch (error) {
    console.error(error)
    dispatch(fetchMenuError())
  }
})

export { fetchedRestaurantMenu }
