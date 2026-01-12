import { api } from "./client";
import type {
  LoginInput,
  SignupInput,
  VerifyRequest,
} from "../models/auth.type";

export const signup = async (data: SignupInput) => {
  const res = await api.post("/auth/register", data);
  return res.data;
};

export const activate = async (token: string) => {
  const res = await api.post("/auth/activate", {}, { params: { token } });
  return res.data;
};

export const login = async (data: LoginInput) => {
  const res = await api.post("/auth/login", data);
  return res.data;
};

export const verifyOtp = async (data: VerifyRequest) => {
  const res = await api.post("/auth/verify-otp", data);
  return res.data;
};

export const sessionStatus = async () => {
  const res = await api.get("/auth/session");
  return res.data as { authenticated: boolean };
};

export const refresh = async () => {
  const res = await api.post("/auth/refresh");
  return res.data;
};

export const logout = async () => {
  await api.post("/auth/logout");
};

export const me = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};
