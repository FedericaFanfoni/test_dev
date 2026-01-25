import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

function RootLayout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full border-2 border-amber-700">
        <AppSidebar />
        <SidebarTrigger />
        <main className="flex-1 border-2 border-amber-300">
          <Outlet />
        </main>
      </div>
    </SidebarProvider>
  );
}

export default RootLayout;
