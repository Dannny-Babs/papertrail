import { useState } from "react"
import { Star, Plus, TrendingUp, Calendar } from "lucide-react"
import Button from "@/components/ui/button"

interface Paper {
    id: string
    title: string
    authors: string
    abstract?: string
    rating?: number
    year?: number
    imageUrl?: string
    recommendationReason?: string
    trendingScore?: number
    createdAt?: string
}

interface RecommendationCardProps {
    paper: Paper
    showReason?: boolean
    showTrendingScore?: boolean
    showDate?: boolean
}

export default function RecommendationCard({
    paper,
    showReason = false,
    showTrendingScore = false,
    showDate = false
}: RecommendationCardProps) {
    const [isAdding, setIsAdding] = useState(false)

    const handleAddToLibrary = async () => {
        setIsAdding(true)
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000))
            // TODO: Call API to add paper to user's library
            console.log("Added to library:", paper.id)
        } catch (error) {
            console.error("Failed to add to library:", error)
        } finally {
            setIsAdding(false)
        }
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
        <div className="flex gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            {/* Image/Preview */}
            <div className="flex-shrink-0">
                <div className="w-16 h-20 bg-gradient-to-br from-amber-100 to-amber-200 rounded-lg flex items-center justify-center">
                    <div className="text-amber-600 text-xs font-medium text-center px-1">
                        {paper.title.split(' ').slice(0, 3).join(' ')}
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 text-sm leading-tight mb-1 line-clamp-2">
                            {paper.title}
                        </h4>
                        <p className="text-xs text-gray-600 mb-2">
                            by {paper.authors} {paper.year && `• ${paper.year}`}
                        </p>

                        {/* Recommendation Reason Badge */}
                        {showReason && paper.recommendationReason && (
                            <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full mb-2">
                                <Star className="w-3 h-3" />
                                {paper.recommendationReason}
                            </div>
                        )}

                        {/* Trending Score */}
                        {showTrendingScore && paper.trendingScore && (
                            <div className="inline-flex items-center gap-1 px-2 py-1 bg-orange-50 text-orange-700 text-xs rounded-full mb-2">
                                <TrendingUp className="w-3 h-3" />
                                Trending score: {paper.trendingScore}
                            </div>
                        )}

                        {/* Date */}
                        {showDate && paper.createdAt && (
                            <div className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full mb-2">
                                <Calendar className="w-3 h-3" />
                                Added {formatDate(paper.createdAt)}
                            </div>
                        )}

                        {/* Rating */}
                        {paper.rating && (
                            <div className="flex items-center gap-1">
                                <Star className="w-3 h-3 text-yellow-400" fill="currentColor" />
                                <span className="text-xs text-gray-600">{paper.rating}</span>
                            </div>
                        )}
                    </div>

                    {/* Action Button */}
                    <div className="flex-shrink-0">
                        <Button
                           
                            onClick={handleAddToLibrary}
                            disabled={isAdding}
                            loading={isAdding}
                            className="flex items-center gap-1 text-xs"
                        >
                            <Plus className="w-3 h-3" />
                            {isAdding ? 'Adding...' : 'Add to Library'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
} 