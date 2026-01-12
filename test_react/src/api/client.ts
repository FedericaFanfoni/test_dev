import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // COOKIE httpOnly
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (err) => {
    if (err.response) {
      throw err.response.data;
    }
    throw err;
  }
);