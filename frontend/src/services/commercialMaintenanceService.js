import axios from "axios";
import useApi from "../../hook/useApi";

const API = "/api/commercial-maintenance";
const api = useApi();

export const addMaintenance = (data) => api.post(`${API}/add`, data);

export const getAllMaintenance = () => api.get(`${API}/all`);

export const getMaintenanceById = (id) => api.get(`${API}/${id}`);

export const updateMaintenance = (id, data) =>
  api.put(`${API}/update/${id}`, data);

export const deleteMaintenance = (id) => api.delete(`${API}/delete/${id}`);
