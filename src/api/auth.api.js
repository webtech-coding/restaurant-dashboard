import { api } from './client'

export const authApi = {
  signIn: (credentials) => api.post('/auth/signin', credentials).then((res) => res.data.data),
  registerOwner: (payload) =>
    api.post('/auth/register/restaurant_owner', payload).then((res) => res.data.data),
  signOut: () => api.post('/auth/signout'),
}
