import { api } from "./client";

export const me = async () => {
  const res = await api.get("/account/me");
  return res.data;
};

export const uploadProfileImage = async (file: File) => {
  const formData = new FormData();
  formData.append("profileImage", file);
  const res = await api.post("/account/upload-profile-image", file);
  return res.data;
};
