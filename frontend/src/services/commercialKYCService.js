const API = "/api/commercial-kyc";

export const getAllKYC = (api) => api.get(`${API}/all`);

export const getKYCById = (api, id) => api.get(`${API}/${id}`);

export const verifyKYC = (api, id, data) =>
  api.put(`${API}/verify/${id}`, data);

export const rejectKYC = (api, id, data) =>
  api.put(`${API}/reject/${id}`, data);
