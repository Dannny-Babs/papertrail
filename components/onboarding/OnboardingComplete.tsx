 
"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import Button from "@/components/ui/button"
import { useOnboarding } from "@/lib/onboarding-context"

export default function OnboardingComplete() {
    const [loading, setLoading] = useState(false)
    const { setStep } = useOnboarding()

    useEffect(() => {
        // Show success toast when component mounts
        toast.success("Welcome to PaperTrail!", {
            description: "Your profile has been set up successfully.",
        })
    }, [])

    const handleGetStarted = async () => {
        setLoading(true)


        try {
            // TODO: Mark onboarding as complete in Supabase
            console.log("Onboarding completed")

            // Redirect to main app
            setStep(3)
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to complete onboarding: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-8">
            <div className="max-w-2xl mx-auto text-center">
                {/* Success Animation */}
                <div className="mb-8">
                    <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                </div>

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                        You&apos;re all set! 🎉
                    </h1>
                    <div className="w-24 h-1 bg-green-500 mx-auto mb-8 rounded-full"></div>
                </div>

                {/* Success Message */}
                <div className="mb-12">
                    <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                        Welcome to the PaperTrail community!
                    </p>
                    <p className="text-lg text-gray-500 dark:text-gray-400 leading-relaxed">
                        You&apos;re now ready to discover, organize, and discuss research papers with your peers.
                    </p>
                </div>

                {/* What's Next */}
                <div className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <div className="text-3xl mb-3">📚</div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Add Your First Paper</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Start building your research library by adding papers you want to read.</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <div className="text-3xl mb-3">👥</div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Explore Your Feed</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Discover papers and insights from researchers you follow.</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <div className="text-3xl mb-3">💬</div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Join Discussions</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Share your thoughts and learn from the community.</p>
                    </div>
                </div>

                {/* Call to Action */}
                <Button
                    onClick={handleGetStarted}
                    disabled={loading}
                    loading={loading}
                    className="bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-8 rounded-full text-lg transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                    {loading ? 'Setting up...' : 'Get Started'}
                </Button>

                {/* Progress indicator */}
                <div className="mt-8 flex justify-center">
                    <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    )
} 
