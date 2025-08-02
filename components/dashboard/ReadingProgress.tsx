import { BookOpen } from "lucide-react"

interface ReadingProgressProps {
    papersRead: number
    nextPaper: string
}

export default function ReadingProgress({ papersRead, nextPaper }: ReadingProgressProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
                <BookOpen className="text-blue-600" size={24} />
                <h2 className="text-xl font-semibold text-gray-900">Your Reading Progress</h2>
            </div>
            <div className="space-y-3">
                <p className="text-gray-600">
                    You&apos;ve read <span className="font-semibold text-gray-900">{papersRead} papers</span> this month
                </p>
                <p className="text-gray-600">
                    Next up: <span className="font-semibold text-gray-900">{nextPaper}</span>
                </p>
            </div>
        </div>
    )
} 