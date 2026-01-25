import { useEffect, useState } from "react";
import {
  AuthContext,
  AuthAccount,
  AuthContextType,
  AuthResponse,
  BootstrapResponse,
} from "./AuthContext";
import {
  useBootstrapAuth,
  useLogout,
  useSessionStatus,
} from "../queries/auth.queries";
import { authToken } from "@/api/authToken";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const logoutMutation = useLogout();
  const sessionStatus = useSessionStatus();

  const bootstrapAuth = useBootstrapAuth(
    ({ accessToken }: BootstrapResponse) => {
      setAccessToken(accessToken);
    },
    () => {
      setAccessToken(null);
      setAccount(null);
    },
  );

  const setSession = ({ accessToken, account }: AuthResponse) => {
    setAccessToken(accessToken);
    setAccount(account);
  };

  const logout = async () => {
    await logoutMutation.mutateAsync(); // invalida refresh token (backend)
    setAccessToken(null);
    setAccount(null);
  };

  const bootstrap = async () => {
    try {
      setIsLoading(true);

      const res = await sessionStatus.refetch();
      const authenticated = res.data?.authenticated === true;

      if (!authenticated) {
        setAccessToken(null);
        setAccount(null);
        return;
      }

      const { accessToken } = await bootstrapAuth.mutateAsync();
      authToken.set(accessToken);
      setAccessToken(accessToken);
    } catch {
      authToken.set(null);
      setAccessToken(null);
      setAccount(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    bootstrap();
  }, []);

  const value: AuthContextType = {
    account,
    accessToken,
    setAccessToken,
    isAuthenticated: Boolean(accessToken),
    isLoading,
    setSession,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
