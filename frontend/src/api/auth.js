import { api } from './axios'

export const login = (numDocumento) =>
  api.post('/auth/login', { numDocumento }).then(r => r.data)

export const getMe = () =>
  api.get('/auth/me').then(r => r.data)
