import Button from "@/components/ui/button"
import { ProgressBar } from "@/components/progress-bar"

interface ContinueReadingProps {
    title: string
    author: string
    progress: number
    onUpdateProgress?: () => void
    onContinueReading?: () => void
}



export default function ContinueReading({
    title,
    author,
    progress,
    onUpdateProgress,
    onContinueReading
}: ContinueReadingProps) {
    return (
       
            <div className="flex flex-col gap-2 mt-4 bg-card-background rounded-xl p-4">
                <h4 className="text-lg font-serif tracking-tight font-semibold text-[#5F4632]">
                    {title}
                </h4>

                <p className="text-sm tracking-tight text-[#5F4632]">
                    by <span className="font-semibold ml-1 pl-1 text-[#5F4632]">{author}</span>
                </p>

                <ProgressBar progress={progress} />

                <div className="flex items-center justify-start gap-2 mt-4">
                    <Button
                        variant="secondary"
                        className="text-sm text-[#5F4632]"
                        onClick={onUpdateProgress}
                    >
                        Update Progress
                    </Button>
                    <Button
                        className="text-sm text-[#5F4632]"
                        onClick={onContinueReading}
                    >
                        Continue Reading
                    </Button>
                </div>
            </div>

    )
}
