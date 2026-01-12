import { useEffect } from "react";
import type {
  AxiosError,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import axios from "axios";
import { useAuth } from "@/auth/AuthContext";

type RetriableConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
};

type QueuedRequest = {
  config: RetriableConfig;
  resolve: (value: AxiosResponse) => void;
  reject: (reason?: unknown) => void;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

export const useInterceptor = () => {
  const { accessToken, setAccessToken, logout } = useAuth();

  useEffect(() => {
    let isRefreshing = false;
    let queue: QueuedRequest[] = [];

    const request = api.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // Aggiunta dell'access token a ogni richiesta
        if (accessToken) {
          config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
      }
    );

    const response = api.interceptors.response.use(
      (res) => res,
      async (err: AxiosError) => {
        const originalRequest = err.config as RetriableConfig | undefined;

        // se non c'è config o non è 401, passa errore
        if (!originalRequest || err.response?.status !== 401) {
          return Promise.reject(err);
        }

        // Evita loop infinito
        if (originalRequest._retry) {
          return Promise.reject(err);
        }

        originalRequest._retry = true;

        // Se un refresh è già in corso, metti in coda
        if (isRefreshing) {
          return new Promise<AxiosResponse>((resolve, reject) => {
            queue.push({ config: originalRequest, resolve, reject });
          });
        }

        isRefreshing = true;

        try {
          const res = await api.post("/auth/refresh");
          const accessToken = res.data.data.accessToken;

          setAccessToken(accessToken);

          // risolve la coda
          // for of supporta await
          for (const { config, resolve, reject } of queue) {
            try {
              config.headers.Authorization = `Bearer ${accessToken}`;
              resolve(await api(config));
            } catch (err) {
              reject(err);
            }
          }
          queue = [];

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;

          return api(originalRequest);
        } catch (refreshError) {
          queue = [];
          logout();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
    );

    return () => {
      api.interceptors.request.eject(request);
      api.interceptors.response.eject(response);
    };
  }, [accessToken, setAccessToken, logout]);
};
