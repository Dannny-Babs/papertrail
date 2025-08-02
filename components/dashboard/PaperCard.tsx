import { Star } from "lucide-react"

interface PaperCardProps {
    title: string
    authors: string
    year: number
    rating: number
    className?: string
}

export default function PaperCard({ title, authors, year, rating, className = "" }: PaperCardProps) {
    return (
        <div className={`bg-card-background rounded-lg p-4 ${className}`}>
            <div className="flex items-start justify-between">
                
                <div className="flex-1"> 

                    <h3 className="font-semibold text-lg text-[#5F4632] mb-1 font-serif tracking-tight">{title}</h3>
                    <p className="text-sm text-[#5F4632] mb-2">{authors} • {year}</p>
                    <div className="flex items-center gap-1">
                        <Star className="text-yellow-400" size={16} fill="currentColor" />
                        <span className="text-sm font-medium text-gray-900">{rating}</span>
                    </div>
                </div>
            </div>
        </div>
    )
} 