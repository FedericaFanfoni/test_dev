import { Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { RouterContext } from "@/router";

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <div className="min-h-dvh min-w-screen flex">
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  ),
  notFoundComponent: () => <div>404 Not Found</div>,
});
