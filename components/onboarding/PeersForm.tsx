
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useState, useEffect } from "react"
import Image from "next/image"
import Button from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useOnboarding } from "@/lib/onboarding-context"
import Link from "next/link"
import { markOnboardingComplete, saveFollowing, updateUserProfile, searchUsers, followUser, unfollowUser } from "@/lib/onboarding"
import { getCurrentUser } from "@/lib/auth"
import { User } from "@supabase/supabase-js"


const FormSchema = z.object({
    following: z.array(z.string()),
})

interface UserResult {
    id: string
    username: string
    full_name: string
    avatar_url?: string
    school: string
    degree: string
}


export default function PeersForm() {
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [searchResults, setSearchResults] = useState<UserResult[]>([])
    const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set())
    const [searching, setSearching] = useState(false)
    const [completing, setCompleting] = useState(false)
    const [currentUser, setCurrentUser] = useState<User | null>(null)

    const { setStep, data } = useOnboarding()

    // Get current user on component mount
    useEffect(() => {
        const getUser = async () => {
            try {
                const user = await getCurrentUser()
                setCurrentUser(user)
            } catch (error) {
                console.error("Failed to get current user:", error)
            }
        }
        getUser()
    }, [])

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            following: [],
        },
    })

    // Search for users
    useEffect(() => {
        const performSearch = async () => {
            if (searchTerm.length < 2 || !currentUser?.id) {
                setSearchResults([])
                return
            }

            setSearching(true)
            try {
                const { data: results, error } = await searchUsers(searchTerm, currentUser.id)
                if (!error && results) {
                    setSearchResults(results)
                } else {
                    setSearchResults([])
                }
            } catch (error) {
                console.error('Search error:', error)
                toast.error('Failed to search for users')
            } finally {
                setSearching(false)
            }
        }

        const debounce = setTimeout(performSearch, 300)
        return () => clearTimeout(debounce)
    }, [searchTerm, currentUser?.id])

    const handleFollow = async (userId: string) => {
        if (!currentUser?.id) {
            toast.error('User not authenticated')
            return
        }

        try {
            await followUser(currentUser.id, userId)
            setFollowedUsers(prev => new Set([...prev, userId]))
            toast.success('User followed successfully!')
        } catch (error) {
            console.error('Follow error:', error)
            toast.error('Failed to follow user')
        }
    }

    const handleUnfollow = async (userId: string) => {
        try {
            // TODO: Implement actual unfollow logic
            setFollowedUsers(prev => {
                const newSet = new Set(prev)
                newSet.delete(userId)
                return newSet
            })
            toast.success('User unfollowed')
        } catch (error) {
            console.error('Unfollow error:', error)
            toast.error('Failed to unfollow user')
        }
    }

    const handleBack = () => {
        setStep(2)
    }

    const handleComplete = async () => {
        if (!currentUser?.id) {
            toast.error('User not authenticated')
            return
        }

        setCompleting(true)
        try {
            // Get onboarding data from context
            const onboardingData = {
                full_name: data.full_name || "",
                username: data.username || "",
                school: data.school || "",
                degree: data.degree || "",
                interests: data.interests || [],
            }

            // Update user profile with onboarding data
            await updateUserProfile(currentUser.id, onboardingData)

            // Mark onboarding as complete
            await markOnboardingComplete(currentUser.id)

            toast.success('Onboarding completed successfully!')

            // Move to next step
            setStep(4)
        } catch (error) {
            console.error('Complete onboarding error:', error)
            toast.error('There was an error completing your profile. Please try again.')
        } finally {
            setCompleting(false)
        }
    }

    const handleSkip = async () => {
        await handleComplete()
    }

    return (
        <div className="w-full">
            <div className="w-full">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        Find your research peers
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300">
                        Connect with researchers you know or admire. You can always find more people later.
                    </p>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <Input
                        type="text"
                        placeholder="Search by name, username, or institution..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-3 border-[1.25px] border-gray-200 rounded-lg h-11 shadow-none placeholder:text-gray-400"
                    />
                </div>



                <div className="flex justify-between">
                    {/* Following Count */}
                    {followedUsers.size > 0 && (
                        <div className="mb-4">
                            <p className="text-sm text-green-600 dark:text-green-400">
                                Following {followedUsers.size} researcher{followedUsers.size !== 1 ? 's' : ''}
                            </p>
                        </div>
                    )}

                    <div className="flex justify-end">
                        <Link href="#" onClick={handleSkip} className="text-sm text-gray-500 dark:text-gray-400">
                            Skip for now
                        </Link>

                    </div>
                </div>


                {/* Search Results */}
                <div className="mb-8">
                    {searching && (
                        <div className=" w-full grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
                            <div className="w-full h-12 from-gray-200 to-gray-300 bg-gradient-to-r rounded-lg ">
                                <div className="w-full h-12 from-gray-200 to-gray-300 bg-gradient-to-r rounded-lg ">

                                </div>
                            </div>
                        </div>
                    )}

                    {searchTerm.length >= 2 && !searching && searchResults.length === 0 && (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            No researchers found matching &quot;{searchTerm}&quot;
                        </div>
                    )}

                    {searchResults.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4  h-[600px] md:h-[400px] max-h-[420px] overflow-y-auto">
                            {searchResults.map(researcher => {
                                const isFollowed = followedUsers.has(researcher.id)
                                return (
                                    <div
                                        key={researcher.id}
                                        className="flex flex-col h-full p-4 md:p-6 border-[1.25px] border-gray-300 rounded-xl bg-white  "
                                    >
                                        {/* Avatar and Name Section */}
                                        <div className="flex flex-col  space-y-4 mb-4">
                                            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center flex-shrink-0">
                                                {researcher.avatar_url ? (
                                                    <Image
                                                        src={researcher.avatar_url}
                                                        alt={researcher.full_name}
                                                        width={48}
                                                        height={48}
                                                        className="w-20 h-20 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-gray-600 dark:text-gray-400 font-medium text-lg">
                                                        {researcher.full_name.charAt(0).toUpperCase()}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                                                    {researcher.full_name}
                                                </h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    @{researcher.username}
                                                </p>
                                            </div>
                                        </div>

                                        {/* School and Degree Info */}
                                        <div className="mb-4">
                                            <p className="text-sm text-gray-600 dark:text-gray-300">
                                                {researcher.school} • {researcher.degree}
                                            </p>
                                        </div>

                                        {/* Follow Button - Always at bottom */}
                                        <div className="mt-auto">
                                            <Button
                                                onClick={() => isFollowed ? handleUnfollow(researcher.id) : handleFollow(researcher.id)}
                                                variant={isFollowed ? "secondary" : "primary"}
                                                className="w-full text-sm px-3 py-2"
                                            >
                                                {isFollowed ? 'Following' : 'Follow'}
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}

                    {searchTerm.length < 2 && (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            <p>Start typing to search for researchers...</p>
                            <p className="text-sm mt-2">Try searching for names, usernames, or institutions</p>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-4">
                    <Button
                        onClick={handleBack}
                        disabled={completing}
                        variant="secondary"
                    >
                        Back
                    </Button>



                    <Button
                        onClick={handleComplete}
                        disabled={completing}
                        loading={completing}
                    >
                        {completing ? 'Completing...' : 'Complete Setup'}
                    </Button>

                </div>
            </div>
        </div>
    )
}

