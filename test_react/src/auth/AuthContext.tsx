import { createContext, useContext } from "react";

export type AuthAccount = {
  id: string;
  email: string;
  name: string;
};

export type AuthContextType = {
  account: AuthAccount | null;
  accessToken: string | null;
  setAccessToken: (accessToken: string) => void;
  isAuthenticated: boolean;
  isReady: boolean | undefined;
  setSession: (data: { accessToken: string; account: AuthAccount }) => void;
  logout: () => void;
  ensureReady: () => Promise<void>
};

export type AuthResponse = {
  accessToken: string;
  account: AuthAccount;
};

export type BootstrapResponse = {
  accessToken: string;
};

export type SessionResponse = {
 authenticated: boolean;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
