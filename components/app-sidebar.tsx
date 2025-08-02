
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarHeader,
} from "@/components/ui/sidebar"
import Image from "next/image"
import { Home, BookOpen, Search, FolderOpen, User, Settings, LogOut } from "lucide-react"

// Menu items for PaperTrail dashboard
const data = {
  navMain: [
    {
      title: "Home",
      url: "/dashboard",
      icon: Home,
    },
    {
      title: "Library",
      url: "/dashboard/library",
      icon: BookOpen,
      items: [
        {
          title: "To Read",
          url: "/dashboard/library/to-read",
        },
        {
          title: "Reading",
          url: "/dashboard/library/reading",
        },
        {
          title: "Read",
          url: "/dashboard/library/read",
        },
      ],
    },
    {
      title: "Discover",
      url: "/dashboard/discover",
      icon: Search,
    },
    {
      title: "Collections",
      url: "/dashboard/collections",
      icon: FolderOpen,
    },
    {
      title: "Profile",
      url: "/dashboard/profile",
      icon: User,
    },
    {
      title: "Settings",
      url: "/dashboard/settings",
      icon: Settings,
    },
    {
      title: "Log out",
      url: "/auth/logout",
      icon: LogOut,
    },
  ],
}

export function AppSidebar() {
  return (
    <Sidebar className="bg-[#FFFDFB]">
      <SidebarHeader>
        <div className="flex items-center py-3 border-b border-[#E4D4C7]">
          <Image src="/images/wordmark.svg" alt="PaperTrail" width={150} height={150} />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {data.navMain.map((item) => {
              const IconComponent = item.icon
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <a href={item.url} className="font-medium flex items-center gap-3">
                      {IconComponent && <IconComponent size={20} />}
                      {item.title}
                    </a>
                  </SidebarMenuButton>
                  {item.items?.length ? (
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild>
                            <a href={subItem.url}>{subItem.title}</a>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  ) : null}
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}