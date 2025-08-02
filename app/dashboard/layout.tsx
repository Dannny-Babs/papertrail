import { SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen bg-sidebar">
    <SidebarProvider>
      <AppSidebar />
      <main className="w-full bg-sidebar md:rounded-tl-2xl  md:ml-4 md:mt-4  border-t border-[1.5px] border-[#87786C] overflow-y-auto">
        {children}
      </main>
    </SidebarProvider>
    </div>
  )
}