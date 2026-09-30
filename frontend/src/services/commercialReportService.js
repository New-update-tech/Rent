import axios from "axios";

const API = "http://localhost:5000/api/commercial-report";

export const getCommercialDashboard = () => axios.get(`${API}/dashboard`);
