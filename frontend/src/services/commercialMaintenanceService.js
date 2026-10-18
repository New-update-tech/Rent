const API = "/api/commercial-maintenance";

export const addMaintenance = (api, data) => api.post(`${API}/add`, data);

export const getAllMaintenance = (api) => api.get(`${API}/all`);

export const getMaintenanceById = (api, id) => api.get(`${API}/${id}`);

export const updateMaintenance = (api, id, data) =>
  api.put(`${API}/update/${id}`, data);

export const deleteMaintenance = (api, id) => api.delete(`${API}/delete/${id}`);
