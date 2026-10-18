const API = "/api/commercial-property";

// Get all properties
export const getProperties = (api, params) => api.get(`${API}/all`, { params });

// Get single property
export const getPropertyById = (api, id) => api.get(`${API}/${id}`);

// Add property
export const addProperty = (api, data) => api.post(`${API}/add`, data);

// Update property
export const updateProperty = (api, id, data) =>
  api.put(`${API}/update/${id}`, data);

// Delete property
export const deleteProperty = (api, id) => api.delete(`${API}/delete/${id}`);
