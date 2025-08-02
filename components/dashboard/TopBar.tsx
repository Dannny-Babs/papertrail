"use client"

import { useState } from "react"
import { Search, Plus, ChevronDown } from "lucide-react"
import Image from "next/image"
import Button from "@/components/ui/button"
import { SidebarTrigger } from "../ui/sidebar"

export default function TopBar() {
    const [searchQuery, setSearchQuery] = useState("")

    return (
        <div className="sticky top-0 z-50 bg-white border-b border-gray-200">
            <div className="flex items-center justify-between px-6 py-4">
                {/* Logo */}
                <div className="flex items-center w-40 h-10" > 
                    <SidebarTrigger  />
                </div>

                {/* Search Bar */}
                <div className="flex-1 max-w-2xl mx-8">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search papers by title, author, or DOI..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                        />
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex items-center gap-3">
                    <Button className="flex items-center gap-2 px-4 py-2 text-sm">
                        <Plus size={16} />
                        Add Paper
                    </Button>

                    {/* Profile Dropdown */}
                    <div className="relative">
                        <button className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                JD
                            </div>
                            <ChevronDown size={16} className="text-gray-500" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
} 