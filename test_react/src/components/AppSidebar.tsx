import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Calendar, Home, Inbox, Search, Settings, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/auth/AuthContext";
import { useMe, useUploadProfileImage } from "@/queries/account.queries";
import { toast } from "sonner";
import { Button } from "./ui/button";

type ProfileImageForm = {
  profileImage: FileList;
};

const items = [
  {
    title: "Home",
    url: "/dashboard",
    icon: Home,
  },
  {
    title: "Inbox",
    url: "#",
    icon: Inbox,
  },
  {
    title: "Calendar",
    url: "#",
    icon: Calendar,
  },
  {
    title: "Search",
    url: "#",
    icon: Search,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
  {
    title: "Logout",
    url: "#",
    icon: LogOut,
  },
];

export function AppSidebar() {
  const navigate = useNavigate();
  const uploadMutation = useUploadProfileImage();
  const { data: user } = useMe();
  const { logout } = useAuth();
  const { register, handleSubmit, reset } = useForm<ProfileImageForm>();

  const handleLogout = () => {
    try {
      logout();
      navigate("/login", { replace: true });
    } catch {
      toast.error("Si è verificato un errore.");
    }
  };

  const onSubmit = (data: ProfileImageForm) => {
    console.log(data);
    const file = data.profileImage?.[0];
    if (!file) return;
    uploadMutation.mutate(file, {
      onSuccess: () => {
        reset();
        toast.success("Immagine profilo aggiornata");
      },
    });
  };

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    onClick={item.title === "Logout" ? handleLogout : undefined}
                  >
                    <a href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
            <div className="w-full flex justify-center py-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Avatar>
                    <AvatarImage
                      src={user?.imageUrl ?? "https://github.com/shadcn.png"}
                    />
                    <AvatarFallback>CN</AvatarFallback>
                  </Avatar>
                </DialogTrigger>
                <DialogContent className="sm:max-w-106.25">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                      <DialogTitle>Immagine profilo</DialogTitle>
                      <DialogDescription>
                        Scegli una nuova immagine del profilo
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2 mb-3 border-2 border-amber-200">
                      <input
                        id="profileImage"
                        type="file"
                        accept="image/*"
                        {...register("profileImage", { required: true })}
                      />
                    </div>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button
                          variant="outline"
                          disabled={uploadMutation.isPending}
                        >
                          Annulla
                        </Button>
                      </DialogClose>
                      <Button type="submit" disabled={uploadMutation.isPending}>
                        {uploadMutation.isPending ? "Caricamento..." : "Salva"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
