import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import type { AuthContextType } from "@/auth/AuthContext";

export type RouterContext = {
  auth: AuthContextType;
};

export const router = createRouter({
  routeTree,
  basepath: "/app",
  context: {
    auth: undefined!,
  },
});