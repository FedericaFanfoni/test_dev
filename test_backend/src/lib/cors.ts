/* 
export const corsConfig = {
    origin: process.env.ALLOWED_CLIENT,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    secure: false,
    sameSite: "lax"
}; */

export function corsConfig() {
  return {
    origin: process.env.ALLOWED_CLIENT,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  };
}