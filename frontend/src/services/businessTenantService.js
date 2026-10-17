import axios from "axios";
import useApi from "../../hook/useApi";

const API = "/api/business-tenant";

const api = useApi();

export const addBusinessTenant = (data) => {
  return api.post(`${API}/add`, data);
};

export const getBusinessTenants = (params) => {
  return api.get(`${API}/all`, {
    params,
  });
};

export const getBusinessTenantById = async (id) => {
  return await api.get(`${API}/${id}`);
};

export const updateBusinessTenant = async (id, data) => {
  return await api.put(`${API}/update/${id}`, data);
};

// export const deleteBusinessTenant = async (id) => {
//   return await api.delete(
//     `https://rentapp-api-vxdq.onrender.com/api/business-tenant/delete/${id}`,
//   );
// };

export const deleteBusinessTenant = (id) => api.delete(`${API}/delete/${id}`);

export const renewLease = async (id, data) => {
  return await api.put(`${API}/renew/${id}`, data);
};

export const getLeaseHistory = (id) => api.get(`${API}/${id}/lease-history`);
