"use client"

import { Star, Bookmark, Eye, Share2, MoreHorizontal, Trash } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

interface PaperCardProps {
    title: string
    authors: string
    year: number
    rating: number
    className?: string
    reason?: string
    dateAdded?: string
    showReason?: boolean
    showDate?: boolean
    gridView?: boolean
    onAddToLibrary?: () => void
    onViewDetails?: () => void
    onShare?: () => void
    onAddToCollection?: () => void

}

export default function PaperCard({
    title,
    authors,
    year,
    rating,
    className = "",
    reason,
    dateAdded,
    showReason = false,
    showDate = false,
    gridView = false,
    onAddToLibrary,
    onViewDetails,
    onShare,
    onAddToCollection
}: PaperCardProps) {

    const renderStars = (rating: number) => {
        const stars = []
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Star
                    key={i}
                    className={`${i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                    size={14}
                />
            )
        }
        return stars
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    return (
        <div className={`bg-card-background rounded-lg p-4 ${className}`}>
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <h3 className="font-semibold text-lg text-[#5F4632] mb-1 font-serif tracking-tight">{title}</h3>
                    <p className="text-sm text-[#5F4632] mb-2">{authors} • {year}</p>

                    {showReason && reason && (
                        <p className="text-xs text-gray-600 mb-2 italic">&ldquo;{reason}&rdquo;</p>
                    )}

                    {showDate && dateAdded && (
                        <p className="text-xs text-gray-500 mb-2">Added {formatDate(dateAdded)}</p>
                    )}

                    <div className="flex items-center gap-1 mb-3">
                        {renderStars(rating)}
                        <span className="text-sm font-medium text-gray-900 ml-1">({rating})</span>
                    </div>
                </div>

                <div className="flex items-center gap-1 ml-4 text-[#5F4632] ">
                    {/* Quick Actions */}
                    <button
                        onClick={onViewDetails || (() => { })}
                        className={`h-8 w-8 p-0 hover:bg-[#F1F0EF] rounded-md flex items-center justify-center transition-colors ${gridView ? "hidden" : ""}`}
                        title="View Details"
                    >
                        <Eye size={14} className="text-gray-600" />
                    </button>

                    <button
                        onClick={onAddToLibrary || (() => { })}
                        className={`h-8 w-8 p-0 hover:bg-[#F1F0EF] rounded-md flex items-center justify-center transition-colors ${gridView ? "hidden" : ""}`}
                        title="Add to Library"
                    >
                        <Bookmark size={14} className="text-gray-600" />
                    </button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                className="h-8 w-8 p-0 hover:bg-[#F1F0EF] rounded-md flex items-center justify-center transition-colors"
                                title="More Options"
                            >
                                <MoreHorizontal size={14} className="text-gray-600" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={onShare || (() => { })}>
                                <Share2 size={14} className="mr-2" />
                                Share Paper
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={onViewDetails || (() => { })}>
                                <Eye size={14} className="mr-2" />
                                View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={onAddToLibrary || (() => { })}>
                                <Bookmark size={14} className="mr-2" />
                                Add to Library
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={onAddToCollection || (() => { })}>
                                <Trash size={14} className="mr-2" />
                                Add to Collection
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    )
} 