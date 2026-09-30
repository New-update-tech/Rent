import axios from "axios";

const API = "http://localhost:5000/api/commercial-lease";

// Get all leases
export const getLeases = (params) => axios.get(`${API}/all`, { params });

// Get single lease
export const getLeaseById = (id) => axios.get(`${API}/${id}`);

// Create lease
export const addLease = (data) => axios.post(`${API}/add`, data);

// Update lease
export const updateLease = (id, data) => axios.put(`${API}/update/${id}`, data);

// Delete lease
export const deleteLease = (id) => axios.delete(`${API}/delete/${id}`);

export const renewLease = (id, data) => axios.put(`${API}/renew/${id}`, data);
