"use client"

import { useSearchParams } from "next/navigation";
import Image from "next/image"
import VerifyForm from "@/components/auth/VerifyForm"

export default function Verify() {
    const searchParams = useSearchParams()
    const email = searchParams.get('email')

    return (
        <div className="flex h-screen bg-white w-full">
            <div className="bg-[#F8F1ED] border-r border-[#817E73] w-1/3 flex flex-col py-16 gap-16 overflow-hidden">
                <h2 className="text-4xl font-semibold p-8 text-[#5F4632] leading-14 flex-shrink-0 font-serif tracking-tight">Discover, organize and discuss research papers with your peers.</h2>
                <div className="flex-1 relative">
                    <Image src="/images/login.png" alt="Login Image" width={1000} height={1000} className="w-full object-cover" />
                </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-8 flex-1 p-16 w-full">
                <VerifyForm email={email} />
            </div>
        </div>
    )
}