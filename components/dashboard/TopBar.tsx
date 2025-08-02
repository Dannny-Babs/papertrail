"use client"

import { useState } from "react"
import { Search, Plus } from "lucide-react"    
import Button from "@/components/ui/button"
import { SidebarTrigger } from "../ui/sidebar"

export default function TopBar() {
    const [searchQuery, setSearchQuery] = useState("")

    return (
        <div className="sticky top-0 z-50 bg-white border-b border-gray-200">
            <div className="flex items-center justify-between px-6 py-3">
                {/* Logo */}
                <div className="flex items-center " >
                    <SidebarTrigger />
                </div>

                {/* Search Bar */}
                <div className="flex-1 max-w-2xl mx-2 md:mx-8">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#8E735F]" size={20} />
                        <input
                            type="text"
                            placeholder="Search papers by title, author, or DOI..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full  pl-10 pr-4 py-2.5 border border-[#E4D4C7] rounded-lg bg-[#F7F2EF] placeholder:text-[#8E735F] focus:bg-white focus:border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-800/20 transition-all"
                        />
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center gap-3">
                    <Button className="flex items-center gap-2 px-4 py-2 text-sm">
                        <Plus size={16} />
                        Add Paper
                    </Button>
                </div>
            </div>
        </div>
    )
} 