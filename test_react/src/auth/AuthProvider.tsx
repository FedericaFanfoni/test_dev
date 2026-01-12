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

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [account, setAccount] = useState<AuthAccount | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const logoutMutation = useLogout();
  const { data: sessionStatus, isLoading: isLoadingStatus } =
    useSessionStatus();

  const bootstrapAuth = useBootstrapAuth(
    ({ accessToken }: BootstrapResponse) => {
      setAccessToken(accessToken);
    },
    () => {
      setAccessToken(null);
      setAccount(null);
    }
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

  useEffect(() => {
    if (isLoadingStatus) return;

    if (sessionStatus?.authenticated) {
      bootstrapAuth.mutate();
    }
  }, [isLoadingStatus, sessionStatus?.authenticated]);

  const isLoading =
    isLoadingStatus ||
    (sessionStatus?.authenticated && bootstrapAuth.isPending);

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
