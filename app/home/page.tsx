"use client"

import { useEffect, useState } from "react"
import { getCurrentUser } from "@/lib/auth"
import { useRouter } from "next/navigation"

export default function Home() {
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const currentUser = await getCurrentUser()
                if (!currentUser) {
                    router.push("/login")
                    return
                }
                setUser(currentUser)
            } catch (error) {
                console.error("Error checking auth:", error)
                router.push("/login")
            } finally {
                setLoading(false)
            }
        }

        checkAuth()
    }, [router])

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 dark:text-gray-300">Loading...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-12">
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                            Welcome to PaperTrail! 🎉
                        </h1>
                        <p className="text-xl text-gray-600 dark:text-gray-300">
                            Your research journey begins here
                        </p>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                            <div className="text-3xl mb-4">📚</div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Add Your First Paper
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                Start building your research library by adding papers you want to read.
                            </p>
                            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                Add Paper
                            </button>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                            <div className="text-3xl mb-4">👥</div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Explore Your Feed
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                Discover papers and insights from researchers you follow.
                            </p>
                            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                View Feed
                            </button>
                        </div>

                        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                            <div className="text-3xl mb-4">💬</div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                Join Discussions
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-4">
                                Share your thoughts and learn from the community.
                            </p>
                            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                Browse Papers
                            </button>
                        </div>
                    </div>

                    {/* User Info */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                            Your Profile
                        </h2>
                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                <span className="text-2xl">👤</span>
                            </div>
                            <div>
                                <p className="text-lg font-medium text-gray-900 dark:text-white">
                                    {user?.email}
                                </p>
                                <p className="text-gray-600 dark:text-gray-400">
                                    Member since {new Date(user?.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
} 