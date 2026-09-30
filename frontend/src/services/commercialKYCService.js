import axios from "axios";

const API = "http://localhost:5000/api/commercial-kyc";

export const getAllKYC = () => axios.get(`${API}/all`);

export const getKYCById = (id) => axios.get(`${API}/${id}`);

export const verifyKYC = (id, data) => axios.put(`${API}/verify/${id}`, data);

export const rejectKYC = (id, data) => axios.put(`${API}/reject/${id}`, data);
