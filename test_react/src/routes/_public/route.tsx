import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_public")({
  beforeLoad: ({ context }) => {
    if (context.auth.isLoading) {
      return;
    }

    if (context.auth.isAuthenticated) {
      throw redirect({ to: "/dashboard", replace: true });
    }
  },
  component: PublicLayout,
});

export default function PublicLayout() {
  return <Outlet />;
}
