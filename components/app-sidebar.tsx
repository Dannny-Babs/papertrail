"use client"

import { usePathname } from "next/navigation"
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
  SidebarGroupLabel,
} from "@/components/ui/sidebar"
import Image from "next/image"
import { HomeSmile, BookBookmark, Compass, Library, Settings, HeadphonesRound } from '@solar-icons/react-perf/Linear'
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
      icon: HomeSmile,
    },
    {
      title: "Library",
      url: "/dashboard/library",
      icon: BookBookmark,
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
      icon: Compass,
    },

  ],
  navCollections: [

    {
      title: "AI Agents",
      url: "/dashboard/collections",
      icon: Library,
    },
    {
      title: "Human-AI Interaction",
      url: "/dashboard/collections",
      icon: Library,
    },
    {
      title: "RAG Databases",
      url: "/dashboard/collections",
      icon: Library,
    },
    {
      title: "LLM Inference",
      url: "/dashboard/collections",
      icon: Library,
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
      icon: HeadphonesRound,
    },
  ],
}

export function AppSidebar() {
  const pathname = usePathname()

  const isActive = (url: string) => {
    if (url === "/dashboard") {
      return pathname === "/dashboard"
    }
    return pathname.startsWith(url)
  }

  return (
    <Sidebar className="bg-[#FFFDFB] border-none">
      <SidebarHeader>
        <div className="flex items-center py-3 border-b border-[#E4D4C7]">
          <Image src="/images/wordmark.svg" alt="PaperTrail" width={150} height={150} />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main</SidebarGroupLabel>
          <SidebarMenu>
            {data.navMain.map((item) => {
              const IconComponent = item.icon
              return (
                <SidebarMenuItem key={item.title} >
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <a href={item.url} className="font-medium flex items-center gap-3">
                      {IconComponent && <IconComponent size={24} />}
                      {item.title}
                    </a>
                  </SidebarMenuButton>
                  {item.items?.length ? (
                    <SidebarMenuSub>
                      {item.items.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton asChild isActive={pathname === subItem.url}>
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
        <SidebarGroup>
          <SidebarGroupLabel>Collections</SidebarGroupLabel>
          <SidebarMenu>
            {data.navCollections.map((item) => {
              const IconComponent = item.icon
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <a href={item.url} className="font-medium flex items-center gap-3">
                      {IconComponent && <IconComponent size={24} />}
                      {item.title}
                    </a>
                  </SidebarMenuButton>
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