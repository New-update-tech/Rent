import axios from "axios";

const API = "https://rentapp-api-vxdq.onrender.com/api/business-tenant";

export const addBusinessTenant = (data) => {
  return axios.post(`${API}/add`, data);
};

export const getBusinessTenants = (params) => {
  return axios.get(`${API}/all`, {
    params,
  });
};

export const getBusinessTenantById = async (id) => {
  return await axios.get(`${API}/${id}`);
};

export const updateBusinessTenant = async (id, data) => {
  return await axios.put(`${API}/update/${id}`, data);
};

// export const deleteBusinessTenant = async (id) => {
//   return await axios.delete(
//     `https://rentapp-api-vxdq.onrender.com/api/business-tenant/delete/${id}`,
//   );
// };

export const deleteBusinessTenant = (id) => axios.delete(`${API}/delete/${id}`);

export const renewLease = async (id, data) => {
  return await axios.put(`${API}/renew/${id}`, data);
};

export const getLeaseHistory = (id) => axios.get(`${API}/${id}/lease-history`);
