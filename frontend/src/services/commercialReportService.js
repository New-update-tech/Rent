import axios from "axios";
import useApi from "../../hook/useApi";

const API = "/api/commercial-report";
const api = useApi();

export const getCommercialDashboard = () => api.get(`${API}/dashboard`);
