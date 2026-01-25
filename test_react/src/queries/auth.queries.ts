import * as authApi from "@/api/auth";
import {
  AuthResponse,
  BootstrapResponse,
  SessionResponse,
} from "@/auth/AuthContext";
import { VerifyRequest } from "@/models/auth.type";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const authKeys = {
  me: ["auth", "me"] as const,
  session: ["auth", "session"] as const,
};

export type ErrorResponse = {
  status: number;
  message: string;
  errors?: unknown;
};

export const useSignup = () => {
  return useMutation({
    mutationFn: authApi.signup,
    onSuccess: () => {
      toast.success("Email di conferma inviata");
    },
  });
};

export const useActivate = () => {
  return useMutation({
    mutationFn: authApi.activate,
    onSuccess: () => {
      toast.success("Account attivato");
    },
  });
};

export const useLogin = () => {
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: () => {
      toast.success("Codice otp inviato");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });
};

export const useVerifyOtp = () => {
  return useMutation({
    mutationFn: async (data: VerifyRequest): Promise<AuthResponse> => {
      const res = await authApi.verifyOtp(data);
      const { accessToken, account } = res.data;
      return { accessToken, account };
    },
    onSuccess: () => {
      toast.success("Sessione avviata");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });
};

export const useSessionStatus = () => {
  return useQuery({
    queryKey: authKeys.session,
    queryFn: async (): Promise<SessionResponse> => {
      try {
        const res = await authApi.sessionStatus();
        const { authenticated } = res.data;
        return { authenticated };
      } catch (err: unknown) {
        const { status } = err as ErrorResponse;
        if (status === 401) {
          return { authenticated: false };
        }

        throw err;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};
// refresh token
export const useBootstrapAuth = (
  onSuccess?: (data: BootstrapResponse) => void,
  onError?: () => void,
  onSettled?: () => void,
) => {
  return useMutation({
    mutationFn: async (): Promise<BootstrapResponse> => {
      const res = await authApi.refresh();
      const { accessToken } = res.data;

      if (!accessToken) {
        throw new Error("No access token in refresh response");
      }

      return { accessToken };
    },
    onSuccess,
    onError,
    onSettled,
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.clear();
      toast.success("Sessione terminata");
    },
  });
};
