"use client"

export function ProgressBar({ progress }: { progress: number }) {
    return (
        <div className="flex flex-col gap-2 mt-4">
            <div className="flex justify-between">
                <p className="text-sm text-[#5F4632]">Reading Progress</p>
                <p className="text-sm text-[#5F4632]">{progress}%</p>
            </div>
            <div className="w-full h-8 p-[3px] bg-white border border-[#F1F0EF] items-center justify-center rounded-md">
                <div className="h-full bg-[#5F4632] rounded-sm" style={{ width: `${progress}%` }} />
            </div>
        </div>

    )
}
