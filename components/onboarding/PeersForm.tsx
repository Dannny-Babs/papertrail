
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import Image from "next/image"

import Button from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"
import { useOnboarding } from "@/lib/onboarding-context"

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

// Mock search function - replace with actual implementation
const searchUsers = async (searchTerm: string, currentUserId: string): Promise<{ data: UserResult[] | null, error: unknown }> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Mock data - replace with actual Supabase query
    const mockUsers: UserResult[] = [
        {
            id: "1",
            username: "dr_smith",
            full_name: "Dr. Sarah Smith",
            avatar_url: undefined,
            school: "Stanford University",
            degree: "PhD in Computer Science"
        },
        {
            id: "2",
            username: "prof_johnson",
            full_name: "Prof. Michael Johnson",
            avatar_url: undefined,
            school: "MIT",
            degree: "PhD in Neuroscience"
        },
        {
            id: "3",
            username: "researcher_lee",
            full_name: "Dr. Emily Lee",
            avatar_url: undefined,
            school: "UC Berkeley",
            degree: "PhD in Environmental Science"
        }
    ]

    const filtered = mockUsers.filter(user =>
        user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.school.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return { data: filtered, error: null }
}

// Mock follow/unfollow functions - replace with actual implementation
const followUser = async (followerId: string, followingId: string) => {
    // TODO: Implement actual follow logic with Supabase
    console.log(`User ${followerId} following ${followingId}`)
}

const updateUserProfile = async (userId: string, profileData: unknown) => {
    // TODO: Implement actual profile update logic with Supabase
    console.log(`Updating profile for user ${userId}:`, profileData)
}

const completeOnboarding = async (userId: string) => {
    // TODO: Implement actual onboarding completion logic with Supabase
    console.log(`Completing onboarding for user ${userId}`)
}

export default function PeersForm() {
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [searchResults, setSearchResults] = useState<UserResult[]>([])
    const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set())
    const [searching, setSearching] = useState(false)
    const [completing, setCompleting] = useState(false)
    const router = useRouter()
    const { setStep } = useOnboarding()
    // Mock current user - replace with actual user context
    const currentUser = { id: "current-user-id" }

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            following: [],
        },
    })

    // Search for users
    useEffect(() => {
        const performSearch = async () => {
            if (searchTerm.length < 2) {
                setSearchResults([])
                return
            }

            setSearching(true)
            try {
                const { data: results, error } = await searchUsers(searchTerm, currentUser.id)
                if (!error && results) {
                    setSearchResults(results)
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
    }, [searchTerm, currentUser.id])

    const handleFollow = async (userId: string) => {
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
        router.push("/onboarding/interests")
    }

    const handleComplete = async () => {
        setCompleting(true)
        try {
            // TODO: Get actual onboarding data from context or form
            const onboardingData = {
                full_name: "John Doe",
                username: "johndoe",
                school: "University of Toronto",
                degree: "PhD in Computer Science",
                interests: ["Machine Learning", "AI"],
            }

            // Update user profile with onboarding data
            await updateUserProfile(currentUser.id, onboardingData)

            // Mark onboarding as complete
            await completeOnboarding(currentUser.id)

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

                {/* Following Count */}
                {followedUsers.size > 0 && (
                    <div className="mb-4">
                        <p className="text-sm text-green-600 dark:text-green-400">
                             Following {followedUsers.size} researcher{followedUsers.size !== 1 ? 's' : ''}
                        </p>
                    </div>
                )}

                {/* Search Results */}
                <div className="mb-8">
                    {searching && (
                        <div className="text-center py-4">
                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto"></div>
                        </div>
                    )}

                    {searchTerm.length >= 2 && !searching && searchResults.length === 0 && (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                            No researchers found matching &quot;{searchTerm}&quot;
                        </div>
                    )}

                    {searchResults.length > 0 && (
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {searchResults.map(researcher => {
                                const isFollowed = followedUsers.has(researcher.id)
                                return (
                                    <div
                                        key={researcher.id}
                                        className="flex flex-col space-y-6  justify-between w-auto p-3 border border-gray-200 rounded-xl bg-white"
                                    >
                                        <div className="flex flex-col  space-y-6">
                                            <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                                {researcher.avatar_url ? (
                                                    <Image
                                                        src={researcher.avatar_url}
                                                        alt={researcher.full_name}
                                                        width={40}
                                                        height={40}
                                                        className="w-10 h-10 rounded-full"
                                                    />
                                                ) : (
                                                    <span className="text-gray-600 dark:text-gray-400 font-medium">
                                                        {researcher.full_name.charAt(0).toUpperCase()}
                                                    </span>
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold tracking-tight  text-lg text-[#1c1712]">
                                                    {researcher.full_name}
                                                </h3>
                                                <p className="text-sm text-[#593415]">
                                                    @{researcher.username} • {researcher.school}
                                                </p>
                                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                                                    {researcher.degree}
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            onClick={() => isFollowed ? handleUnfollow(researcher.id) : handleFollow(researcher.id)}
                                            variant={isFollowed ? "secondary" : "primary"}
                                            className="  text-sm px-4 py-2"
                                        >
                                            {isFollowed ? 'Following' : 'Follow'}
                                        </Button>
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

                <div className="flex justify-between">
                    <Button
                        onClick={handleBack}
                        disabled={completing}
                        variant="secondary"
                    >
                         Back
                    </Button>

                    <div className="flex space-x-3">
                        <Button
                            onClick={handleSkip}
                            disabled={completing}
                            variant="secondary"
                        >
                            Skip for now
                        </Button>
                        <Button
                            onClick={handleComplete}
                            disabled={completing}
                            loading={completing}
                        >
                            {completing ? 'Completing...' : 'Complete Setup →'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
} 
