"use client"; // Bắt buộc phải có "use client" để sử dụng hook usePathname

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
import { Home, Key } from "lucide-react";
import { useSearchParams } from "next/navigation";
// Bỏ import hook usePathname vì nó là của Next.js
// import { usePathname } from "next/navigation";

// Menu items.
const items = [
  {
    title: "Translate",
    url: "/translate",
    icon: Home,
  },
  {
    title: "API Key",
    url: "/translate/api-key",
    icon: Key,
  },
];

export function AppSidebar() {
  // Lấy đường dẫn URL hiện tại bằng `window.location.pathname`
  // thay vì hook `usePathname` của Next.js
  const searchParams = useSearchParams();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>AI Translator</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                // Kiểm tra xem item có đang active không
                const isActive = searchParams.get("pathname") === item.url;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      className={isActive ? "text-blue-700" : ""}
                      // Sử dụng variant "secondary" cho trạng thái active
                      // và "ghost" cho trạng thái mặc định
                      variant={isActive ? "outline" : "default"}
                    >
                      <a href={item.url}>
                        <item.icon className="h-4 w-4" />{" "}
                        {/* Thêm class cho icon */}
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
