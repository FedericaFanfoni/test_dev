import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import { router } from "./router";
import { Toaster } from "sonner";
import { AuthProvider } from "./auth/AuthProvider";
import { InterceptorProvider } from "./api/InterceptorProvider";
import "./index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <Toaster richColors position="bottom-center" theme="system" />
    <AuthProvider>
      <InterceptorProvider>
        <RouterProvider router={router} />
      </InterceptorProvider>
    </AuthProvider>
  </QueryClientProvider>
);
