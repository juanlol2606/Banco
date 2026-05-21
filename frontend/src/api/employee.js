import { api } from './axios'

export const getAllEmployees = () =>
  api.get('/employee').then(r => r.data)

export const createEmployee = (data) =>
  api.post('/employee', data).then(r => r.data)

export const updateEmployee = (id, data) =>
  api.patch(`/employee/${id}/employee`, data).then(r => r.data)

export const deleteEmployee = (id) =>
  api.delete(`/employee/${id}/employee`).then(r => r.data)

export const getPendingLoans = () =>
  api.get('/employee/loans/pending').then(r => r.data)

export const getAllLoans = (params = {}) =>
  api.get('/employee/loans/all', { params }).then(r => r.data)

export const createClient = (data) =>
  api.post('/employee/client', data).then(r => r.data)

export const updateClient = (id, data) =>
  api.patch(`/employee/client/${id}`, data).then(r => r.data)

export const deleteClient = (id) =>
  api.delete(`/employee/client/${id}`).then(r => r.data)

export const reviewLoan = (empId, loanId, isApproved) =>
  api.patch(`/employee/${empId}/loan/${loanId}/review`, { isApproved }).then(r => r.data)

export const issueCard = (empId, data) =>
  api.post(`/employee/${empId}/card`, data).then(r => r.data)
