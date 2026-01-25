import * as accountApi from "@/api/account";
import {
  useMutation,
  useQuery /* useQueryClient */,
} from "@tanstack/react-query";
import { useAuth } from "@/auth/AuthContext";

export const accountKeys = {
  me: ["account"] as const,
};

type SafeAccount = {
  id: string;
  email: string;
  name: string;
  imageUrl: string | null;
  createdAt: Date;
  active: boolean;
  enabled2FA: boolean;
};

export const useMe = () => {
  const { isAuthenticated } = useAuth();
  return useQuery<SafeAccount>({
    queryKey: accountKeys.me,
    queryFn: async () => {
      const res = await accountApi.me();
      const { account } = res.data;
      return account;
    },
    enabled: isAuthenticated,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
};

export const useUploadProfileImage = (
    onSuccess?: () => void,
) => {
  return useMutation({
    mutationFn: accountApi.uploadProfileImage,
    onSuccess
  });
};
