import axios from "axios";

const API = "https://rentapp-api-vxdq.onrender.com/api/commercial-property";

// Get all properties
export const getProperties = (params) => axios.get(`${API}/all`, { params });

// Get single property
export const getPropertyById = (id) => axios.get(`${API}/${id}`);

// Add property
export const addProperty = (data) => axios.post(`${API}/add`, data);

// Update property
export const updateProperty = (id, data) =>
  axios.put(`${API}/update/${id}`, data);

// Delete property
export const deleteProperty = (id) => axios.delete(`${API}/delete/${id}`);
