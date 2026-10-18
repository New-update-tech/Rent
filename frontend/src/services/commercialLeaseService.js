const API = "/api/commercial-lease";

// Get all leases
export const getLeases = (api, params) => api.get(`${API}/all`, { params });

// Get single lease
export const getLeaseById = (api, id) => api.get(`${API}/${id}`);

// Create lease
export const addLease = (api, data) => api.post(`${API}/add`, data);

// Update lease
export const updateLease = (api, id, data) =>
  api.put(`${API}/update/${id}`, data);

// Delete lease
export const deleteLease = (api, id) => api.delete(`${API}/delete/${id}`);

export const renewLease = (api, id, data) =>
  api.put(`${API}/renew/${id}`, data);
