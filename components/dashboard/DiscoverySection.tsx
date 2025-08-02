import { Star, TrendingUp, Users } from "lucide-react"
import PaperCard from "./PaperCard"

interface Paper {
    title: string
    authors: string
    rating: number
    year: number
}

interface Collection {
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

    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
                {getIcon()}
                <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            </div>

            {papers && (
                <div className="space-y-4">
                    {papers.map((paper, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div>
                                <h3 className="font-medium text-gray-900">{paper.title}</h3>
                                <p className="text-sm text-gray-600">{paper.authors} • {paper.year}</p>
                            </div>
                            <div className="flex items-center gap-1">
                                <Star className="text-yellow-400" size={16} fill="currentColor" />
                                <span className="text-sm font-medium text-gray-900">{paper.rating}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {collections && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {collections.map((collection, index) => (
                        <div key={index} className="p-4 bg-gray-50 rounded-lg">
                            <h3 className="font-medium text-gray-900 mb-1">{collection.title}</h3>
                            <p className="text-sm text-gray-600">by {collection.author} • {collection.paperCount} papers</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
} 