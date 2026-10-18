const API = "/api/commercial-rent-payment";

export const getCommercialRentPayments = (api, params) =>
  api.get(`${API}`, { params });

export const getCommercialPaymentById = (api, id) => api.get(`${API}/${id}`);

export const receiveCommercialRent = (api, id, data) =>
  api.put(`${API}/receive/${id}`, data);

export const deleteCommercialPayment = (api, id) => api.delete(`${API}/${id}`);

export const generateMonthlyCommercialRent = (api) =>
  api.post(`${API}/generate`);

export const getCommercialPaymentHistory = (api, id) =>
  api.get(`${API}/history/${id}`);
