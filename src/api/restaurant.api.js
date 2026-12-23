import { api } from './client'

export const restaurantApi = {
  getMine: () => api.get('/restaurant/me').then((res) => res.data.data.restaurants),
}
