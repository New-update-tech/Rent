import axios from "axios";

const API = "http://localhost:5000/api/commercial-maintenance";

export const addMaintenance = (data) => axios.post(`${API}/add`, data);

export const getAllMaintenance = () => axios.get(`${API}/all`);

export const getMaintenanceById = (id) => axios.get(`${API}/${id}`);

export const updateMaintenance = (id, data) =>
  axios.put(`${API}/update/${id}`, data);

export const deleteMaintenance = (id) => axios.delete(`${API}/delete/${id}`);
