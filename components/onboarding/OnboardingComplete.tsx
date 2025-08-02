
"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import Button from "@/components/ui/button"
import { markOnboardingComplete } from "@/lib/onboarding";
import { getCurrentUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
export default function OnboardingComplete() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    useEffect(() => {
        // Show success toast when component mounts
        toast.success("Welcome to PaperTrail!", {
            description: "Your profile has been set up successfully.",
        })
    }, [])

    const handleGetStarted = async () => {
        setLoading(true)
        const currentUser = await getCurrentUser()

        try {
            await markOnboardingComplete(currentUser?.id || "")
            router.push("/dashboard")
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to complete onboarding: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className=" w-full ">
            {/* Success Animation */}
            <div className="mb-8 max-w-xs mx-auto">
                <DotLottieReact
                    src="https://lottie.host/c2d46d3e-29e3-49a4-902f-a291966a0983/im5C3EWSKJ.lottie"
                    className="w-full h-full"
                />
            </div>

            {/* Header */}
            <div className="mb-8 max-w-xl">
                <h1 className="text-3xl  font-bold text-amber-950 mb-2 leading-11 font-serif tracking-tight">
                    Welcome to the
                    <br />
                    PaperTrail community!
                </h1>
                <p className=" text-neutral-500 leading-relaxed ">
                    You&apos;re now ready to discover, organize, and discuss research papers with your peers.
                </p>
            </div>

          
          



            {/* Call to Action */}
            <Button
                onClick={handleGetStarted}
                disabled={loading}
                loading={loading}

            >
                {loading ? 'Setting up...' : 'Get Started'}
            </Button>


        </div>

    )
} 
