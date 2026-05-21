import { api } from './axios'

export const getAllClients = (params = {}) =>
  api.get('/client', { params }).then(r => r.data)

export const getClientSummary = (id) =>
  api.get(`/client/${id}/summary`).then(r => r.data)

export const requestLoan = (id, data) =>
  api.post(`/client/${id}/loan`, data).then(r => r.data)

export const payLoan = (id, loanId, data) =>
  api.post(`/client/${id}/loan/${loanId}/pay`, data).then(r => r.data)

export const makeTransaction = (id, data) =>
  api.post(`/client/${id}/transaction`, data).then(r => r.data)

export const updateCardStatus = (id, cardId, data) =>
  api.patch(`/client/${id}/card/${cardId}/status`, data).then(r => r.data)
