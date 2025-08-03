"use client"

import Image from "next/image"
import PaperCard from "./PaperCard"
import { User } from "lucide-react"

interface User {
    name: string
    avatar: string
    handle: string
}

interface Paper {
    title: string
    authors: string
    rating: number
    year: number
}

interface SocialFeedItemProps {
    user: User
    action: string
    paper: Paper
    timestamp: string
}

export default function SocialFeedItem({ user, action, paper, timestamp }: SocialFeedItemProps) {
    return (
        <div className="bg-white p-4 border-t border-[#F1F0EF]">
            <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center ">
                    {user.avatar ? (
                        <Image src={user.avatar} alt={user.name} width={200} height={200} className="rounded-full object-cover" />
                    ) : (
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-medium bg-[#F7F2EF] border border-[#E4D4C7]">
                            <span className="text-[#5F4632] font-medium text-lg">
                                {user.name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()}
                            </span>
                        </div>
                    )}

                </div>
                <div className="flex-1">
                    <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex flex-col items-start mb-2">
                            <span className="font-semibold text-[#5F4632]">{user.name}</span>
                            <span className="text-[#B49C83] text-sm">{user.handle}</span>
                        </div>
                        <span className="text-[#5F4632] text-sm ">{timestamp}</span>
                    </div>
                    <p className="text-gray-600 mb-4 tracking-tight">
                        {action} <span className="font-medium text-[#5F4632] font-serif tracking-tight">{paper.title}</span>
                    </p>

                    <PaperCard
                        title={paper.title}
                        authors={paper.authors}
                        year={paper.year}
                        rating={paper.rating}
                    />
                </div>
            </div>
        </div>
    )
} 