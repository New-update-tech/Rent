import axios from "axios";
import useApi from "../../hook/useApi";

const API = "/api/commercial-kyc";
const api = useApi();

export const getAllKYC = () => api.get(`${API}/all`);

export const getKYCById = (id) => api.get(`${API}/${id}`);

export const verifyKYC = (id, data) => api.put(`${API}/verify/${id}`, data);

export const rejectKYC = (id, data) => api.put(`${API}/reject/${id}`, data);
