import axios from "axios";
import useApi from "../../hook/useApi";

const API = "/api/commercial-property";
const api = useApi();

// Get all properties
export const getProperties = (params) => api.get(`${API}/all`, { params });

// Get single property
export const getPropertyById = (id) => api.get(`${API}/${id}`);

// Add property
export const addProperty = (data) => api.post(`${API}/add`, data);

// Update property
export const updateProperty = (id, data) =>
  api.put(`${API}/update/${id}`, data);

// Delete property
export const deleteProperty = (id) => api.delete(`${API}/delete/${id}`);
