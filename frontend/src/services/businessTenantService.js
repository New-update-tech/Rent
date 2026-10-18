const API = "/api/business-tenant";

export const addBusinessTenant = (api, data) => api.post(`${API}/add`, data);

export const getBusinessTenants = (api, params) =>
  api.get(`${API}/all`, { params });

export const getBusinessTenantById = (api, id) => api.get(`${API}/${id}`);

export const updateBusinessTenant = (api, id, data) =>
  api.put(`${API}/update/${id}`, data);

export const deleteBusinessTenant = (api, id) =>
  api.delete(`${API}/delete/${id}`);

export const renewLease = (api, id, data) =>
  api.put(`${API}/renew/${id}`, data);

export const getLeaseHistory = (api, id) =>
  api.get(`${API}/${id}/lease-history`);
