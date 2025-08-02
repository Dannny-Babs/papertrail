"use client"

export function ProgressBar({ progress }: { progress: number }) {
    return (
        <div className="w-full h-10 p-[3px] bg-white border border-[#F1F0EF] items-center justify-center rounded-md">
            <div className="h-full bg-[#5F4632] rounded-sm" style={{ width: `${progress}%` }}>
                <div className="flex items-center justify-start p-2 h-full">  
                    <span className="text-sm text-white ml-2">
                        {progress}%
                    </span>
                </div>
            </div>
        </div>
    )
}
