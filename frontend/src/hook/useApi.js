import axios from "axios";
import { useAuth } from "@clerk/clerk-react";

const API_URL = "https://rentapp-api-vxdq.onrender.com";

const useApi = () => {
  const { getToken } = useAuth();

  const api = axios.create({
    baseURL: API_URL,
  });

  api.interceptors.request.use(async (config) => {
    const token = await getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  return api;
};

export default useApi;
