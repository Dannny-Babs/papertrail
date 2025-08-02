import PaperCard from "./PaperCard"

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
        <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {user.name.charAt(0)}
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="font-medium text-gray-900">{user.name}</span>
                        <span className="text-gray-500">{user.handle}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500">{timestamp}</span>
                    </div>
                    <p className="text-gray-600 mb-4">
                        {action} <span className="font-medium">{paper.title}</span>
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