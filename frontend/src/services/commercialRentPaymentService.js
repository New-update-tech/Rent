import axios from "axios";

const API = "http://localhost:5000/api/commercial-rent-payment";

export const getCommercialRentPayments = (params) =>
  axios.get(`${API}`, { params });

export const getCommercialPaymentById = (id) => axios.get(`${API}/${id}`);

export const receiveCommercialRent = (id, data) =>
  axios.put(`${API}/receive/${id}`, data);

export const deleteCommercialPayment = (id) => axios.delete(`${API}/${id}`);

export const generateMonthlyCommercialRent = () =>
  axios.post(`${API}/generate`);

export const getCommercialPaymentHistory = (id) =>
  axios.get(`${API}/history/${id}`);
