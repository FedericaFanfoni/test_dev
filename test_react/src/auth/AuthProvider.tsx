import { useEffect, useRef, useState } from "react";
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
  const [isReady, setIsReady] = useState<boolean>(false);

  const bootstrapPromiseRef = useRef<Promise<void> | null>(null);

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
      const { data: authenticated } = await sessionStatus.refetch();

      if (!authenticated) {
        return;
      }

      const { accessToken } = await bootstrapAuth.mutateAsync();
      setAccessToken(accessToken);
    } catch {
      setAccessToken(null);
      setAccount(null);
    } finally {
      setIsReady(true);
    }
  };

  const ensureReady = () => {
    if (!bootstrapPromiseRef.current) {
      bootstrapPromiseRef.current = bootstrap();
    }
    return bootstrapPromiseRef.current;
  };

  useEffect(() => {
    ensureReady();
  }, []);

  const value: AuthContextType = {
    account,
    accessToken,
    setAccessToken,
    isAuthenticated: Boolean(accessToken),
    isReady,
    setSession,
    logout,
    ensureReady,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
