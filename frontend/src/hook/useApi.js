import axios from "axios";
import { useAuth } from "@clerk/clerk-react";
import { useMemo } from "react";
import useApi from "../../hook/useApi";

const API_URL = "https://rentapp-api-vxdq.onrender.com";

const useApi = () => {
  const { getToken, isSignedIn, isLoaded } = useAuth();

  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: API_URL,
    });

    instance.interceptors.request.use(
      async (config) => {
        if (!isLoaded || !isSignedIn) {
          console.error("Clerk session is not ready or user is signed out.");

          return Promise.reject(
            new Error("Please wait for Clerk authentication."),
          );
        }

        const token = await getToken();
        console.log("API request URL:", config.url);
        console.log("Clerk token exists:", Boolean(token));

        if (!token) {
          console.error("Clerk returned no session token.");

          return Promise.reject(
            new Error("Unable to obtain Clerk session token."),
          );
        }

        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;

        console.log(
          "API request authenticated:",
          config.method?.toUpperCase(),
          config.url,
          "Token attached:",
          Boolean(config.headers.Authorization),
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
