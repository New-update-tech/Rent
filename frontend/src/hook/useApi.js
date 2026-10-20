import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { useMemo } from "react";

const API_URL = "https://rentapp-api-vxdq.onrender.com";

const useApi = () => {
  const { getToken, isSignedIn, isLoaded } = useAuth();

  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: API_URL,
      headers: {
        "Content-Type": "application/json",
      },
    });

    instance.interceptors.request.use(
      async (config) => {
        if (!isLoaded) {
          return Promise.reject(
            new Error("Clerk authentication is still loading."),
          );
        }

        if (!isSignedIn) {
          return Promise.reject(
            new Error("Please sign in before making API requests."),
          );
        }

        const token = await getToken();

        if (!token) {
          return Promise.reject(
            new Error("Unable to obtain Clerk session token."),
          );
        }

        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;

        console.log(
          "Authenticated API request:",
          config.method?.toUpperCase(),
          `${API_URL}${config.url}`,
        );

        return config;
      },
      (error) => Promise.reject(error),
    );

    return instance;
  }, [getToken, isLoaded, isSignedIn]);

  return api;
};

export default useApi;
