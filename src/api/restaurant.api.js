import { api } from './client'

export const restaurantApi = {
  getMine: () => api.get('/restaurant/me').then((res) => res.data.data.restaurants),
  getMenu: (slug) =>
    api.get(`/restaurant/${encodeURIComponent(slug)}`).then((res) => res.data.data.menu),
}
