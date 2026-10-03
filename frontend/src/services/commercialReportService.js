import axios from "axios";

const API = "https://rentapp-api-vxdq.onrender.com/api/commercial-report";

export const getCommercialDashboard = () => axios.get(`${API}/dashboard`);
