"use client"

import { Star, TrendingUp, Users } from "lucide-react"
import PaperCard from "./PaperCard"

interface Paper {
    id: string
    title: string
    authors: string
    rating: number
    year: number
}

interface Collection {
    id: string
    title: string
    author: string
    paperCount: number
}

interface DiscoverySectionProps {
    type: "top-rated" | "trending" | "collections"
    title: string
    papers?: Paper[]
    collections?: Collection[]
}

export default function DiscoverySection({ type, title, papers, collections }: DiscoverySectionProps) {
    const getIcon = () => {
        switch (type) {
            case "top-rated":
                return <Star className="text-yellow-500" size={24} />
            case "trending":
                return <TrendingUp className="text-green-500" size={24} />
            case "collections":
                return <Users className="text-purple-500" size={24} />
            default:
                return null
        }
    }

    const handleAddToLibrary = (paperId: string) => {
        console.log("Adding to library:", paperId)
        // TODO: Implement add to library functionality
    }

    const handleViewDetails = (paperId: string) => {
        console.log("Viewing details:", paperId)
        // TODO: Implement view details functionality
    }

    const handleShare = (paperId: string) => {
        console.log("Sharing paper:", paperId)
        // TODO: Implement share functionality
    }

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
                {getIcon()}
                <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            </div>

            {papers && (
                <div className="space-y-4">
                    {papers.map((paper) => (
                        <PaperCard
                            key={paper.id}
                            title={paper.title}
                            authors={paper.authors}
                            year={paper.year}
                            rating={paper.rating}
                            onAddToLibrary={() => handleAddToLibrary(paper.id)}
                            onViewDetails={() => handleViewDetails(paper.id)}
                            onShare={() => handleShare(paper.id)}
                        />
                    ))}
                </div>
            )}

            {collections && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {collections.map((collection) => (
                        <div key={collection.id} className="p-4 bg-gray-50 rounded-lg border border-[#F1F0EF] hover:shadow-sm transition-shadow">
                            <h3 className="font-medium text-gray-900 mb-1">{collection.title}</h3>
                            <p className="text-sm text-gray-600">by {collection.author} • {collection.paperCount} papers</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
} 