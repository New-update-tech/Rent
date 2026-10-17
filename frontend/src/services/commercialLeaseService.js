import axios from "axios";
import useApi from "../../hook/useApi";

const API = "/api/commercial-lease";
const api = useApi();

// Get all leases
export const getLeases = (params) => api.get(`${API}/all`, { params });

// Get single lease
export const getLeaseById = (id) => api.get(`${API}/${id}`);

// Create lease
export const addLease = (data) => api.post(`${API}/add`, data);

// Update lease
export const updateLease = (id, data) => api.put(`${API}/update/${id}`, data);

// Delete lease
export const deleteLease = (id) => api.delete(`${API}/delete/${id}`);

export const renewLease = (id, data) => api.put(`${API}/renew/${id}`, data);
