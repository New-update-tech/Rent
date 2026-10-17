import axios from "axios";
import useApi from "../../hook/useApi";

const API = "/api/commercial-rent-payment";
const api = useApi();

export const getCommercialRentPayments = (params) =>
  api.get(`${API}`, { params });

export const getCommercialPaymentById = (id) => api.get(`${API}/${id}`);

export const receiveCommercialRent = (id, data) =>
  api.put(`${API}/receive/${id}`, data);

export const deleteCommercialPayment = (id) => api.delete(`${API}/${id}`);

export const generateMonthlyCommercialRent = () => api.post(`${API}/generate`);

export const getCommercialPaymentHistory = (id) =>
  api.get(`${API}/history/${id}`);
