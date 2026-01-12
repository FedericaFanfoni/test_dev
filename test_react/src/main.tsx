import { createRoot } from "react-dom/client";
import { RouterProvider} from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router } from "./router";
import { Toaster } from "sonner";
import { AuthProvider } from "./auth/AuthProvider";
import { InterceptorProvider } from "./api/InterceptorProvider";
import { useAuth } from "./auth/AuthContext";
import "./index.css";

// eslint-disable-next-line react-refresh/only-export-components
const RouterWithAuth = () => {

  const auth = useAuth();

  if (auth.isLoading) return null;

  return (
    <RouterProvider
      router={router}
      context={{ auth }}
    />
  );
};

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <Toaster richColors position="bottom-center" theme="system" />
    <AuthProvider>
      <InterceptorProvider>
        <RouterWithAuth />
      </InterceptorProvider>
    </AuthProvider>
  </QueryClientProvider>
);
