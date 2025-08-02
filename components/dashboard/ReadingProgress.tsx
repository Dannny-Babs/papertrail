import { BookmarkSquare } from '@solar-icons/react-perf/Linear'

interface ReadingProgressProps {
    papersRead: number | "0"
    totalPapersRead: number | "0"
}

export default function ReadingProgress({ papersRead, totalPapersRead }: ReadingProgressProps) {
    return (
        <div className="bg-white rounded-xl border border-[#F1F0EF] p-6 mb-4">
            <div className="flex items-center gap-3 mb-4">
                <BookmarkSquare className="text-[#5F4632]" size={20} />
                <h2 className="text-lg font-semibold text-[#5F4632] tracking-tight">Your Reading Progress</h2>
            </div>
            <div className="flex items-center justify-between">
                <div className="flex flex-col w-full">
                    <p className="text-sm  font-sans text-[#5F4632] tracking-tight my-2">
                        Read this month
                    </p>
                    <h2 className="text-3xl  font-semibold font-serif text-[#5F4632] tracking-tight">
                        {papersRead} <span className="text-sm font-regular font-sans text-[#5F4632] tracking-tight">papers</span>
                    </h2>

                </div>

                <div className="flex flex-col w-full">
                    <p className="text-sm  font-sans text-[#5F4632] tracking-tight my-2">
                        Total papers read
                    </p>
                    <h2 className="text-3xl  font-semibold font-serif text-[#5F4632] tracking-tight">
                        {totalPapersRead} <span className="text-sm font-regular font-sans text-[#5F4632] tracking-tight">papers</span>
                    </h2>
                </div>


            </div>
        </div>
    )
} 