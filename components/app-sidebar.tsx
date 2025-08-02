"use client"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar"
import Image from "next/image"
import { Home, BookOpen, Search, FolderOpen, Settings, Headset } from "lucide-react"
import { NavSecondary } from "./nav-secondary"
import { NavUser } from "./nav-user"

// Menu items for PaperTrail dashboard
const data = {
  user: {
    name: "John Doe",
    email: "john.doe@example.com",
    avatar: "/images/avatar.png",
  },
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
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: Settings,
    },
    {
      title: "Get Help",
      url: "#",
      icon: Headset,
   },
  ],
}

export function AppSidebar() {
  return (
    <Sidebar className="bg-[#FFFDFB] border-none">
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
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}