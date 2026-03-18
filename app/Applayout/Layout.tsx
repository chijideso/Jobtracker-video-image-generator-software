"use client";

import {
  Sidebar, SidebarContent, SidebarFooter,
  SidebarGroup, SidebarGroupLabel, SidebarGroupContent,
  SidebarMenu, SidebarMenuItem, SidebarMenuButton,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Briefcase, Settings,
  LogOut, User, BarChart3,
} from "lucide-react";
import { authClient } from "@/lib/auth-client"; // your better-auth client

const MAIN_NAV = [
  { label: "Dashboard",  path: "/dashboard",          icon: LayoutDashboard },
  { label: "Apartment",  path: "/apartment",          icon: LayoutDashboard },
  { label: "Analytics",  path: "/analytics",           icon: BarChart3       },
  { label: "Jobs",       path: "/jobs",                icon: Briefcase       },
  { label: "Profile",    path: "/profile",             icon: User            },
  { label: "Settings",   path: "/settings",            icon: Settings        },

];

export default function AppSidebar() {
  const pathname = usePathname();
  const router   = useRouter();

  const isActive = (path: string) => {
    if (path === "/dashboard") return pathname === "/dashboard";
    return pathname === path || pathname.startsWith(path + "/");
  };

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
  };

  return (
    <Sidebar collapsible="icon">
      {/* Logo */}
      <SidebarHeader className=" px-4 py-4">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="h-8 w-8 rounded-md bg-brand flex items-center justify-center flex-shrink-0">
            <Briefcase   size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg truncate group-data-[collapsible=icon]:hidden">
            Job Tracker
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MAIN_NAV.map(({ label, path, icon: Icon }) => (
                <SidebarMenuItem key={path}>
                  <SidebarMenuButton
                    isActive={isActive(path)}
                    tooltip={label}
                    onClick={() => router.push(path)}
                    className="cursor-pointer px-3 py-2 rounded-md hover:bg-gray-100 data-[active=true]:bg-brand data-[active=true]:text-white"

                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Logout */}
      <SidebarFooter className=" p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Logout"
              onClick={handleLogout}
              className="cursor-pointer text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}