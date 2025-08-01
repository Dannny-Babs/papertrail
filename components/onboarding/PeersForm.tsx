 
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Image from "next/image"

import Button from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"

const FormSchema = z.object({
    following: z.array(z.string()),
})

// Mock suggested users - in real app, these would come from the database
const suggestedUsers = [
    {
        id: "1",
        username: "dr_smith",
        fullName: "Dr. Sarah Smith",
        avatar: null,
        bio: "Research scientist in machine learning and AI",
        interests: ["artificial-intelligence", "machine-learning", "computer-science"]
    },
    {
        id: "2",
        username: "prof_johnson",
        fullName: "Prof. Michael Johnson",
        avatar: null,
        bio: "Professor of neuroscience and cognitive psychology",
        interests: ["neuroscience", "psychology", "biology"]
    },
    {
        id: "3",
        username: "researcher_lee",
        fullName: "Dr. Emily Lee",
        avatar: null,
        bio: "Environmental scientist studying climate change",
        interests: ["environmental-science", "biology", "chemistry"]
    },
    {
        id: "4",
        username: "data_analyst",
        fullName: "Alex Chen",
        avatar: null,
        bio: "Data scientist working on healthcare analytics",
        interests: ["data-science", "medicine", "machine-learning"]
    },
    {
        id: "5",
        username: "quantum_physicist",
        fullName: "Dr. David Rodriguez",
        avatar: null,
        bio: "Quantum physicist researching quantum computing",
        interests: ["physics", "computer-science", "mathematics"]
    }
]

export default function PeersForm() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            following: [],
        },
    })

    const handleSubmit = async (data: z.infer<typeof FormSchema>) => {
        setLoading(true)    

        try {
            // TODO: Save following relationships to Supabase
            console.log("Following users:", data.following)
            toast.success("Following preferences saved!")

            // Navigate to next step
            router.push("/onboarding/complete")
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to save following preferences: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }

    const handleSkip = () => {
        router.push("/onboarding/complete")
    }

    return (
        <div className="w-full">
            <div className="w-full">
                <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            Connect with peers
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300">
                            Follow researchers and discover papers through your network
                        </p>
                    </div>

                {/* Suggested Users */}
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="following"
                            render={() => (
                                <FormItem>
                                    <div className="space-y-4">
                                        {suggestedUsers.map((user) => (
                                            <FormField
                                                key={user.id}
                                                control={form.control}
                                                name="following"
                                                render={({ field }) => {
                                                    return (
                                                        <FormItem
                                                            key={user.id}
                                                            className="flex flex-row items-start space-x-3 space-y-0 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                                                        >
                                                            <FormControl>
                                                                <Checkbox
                                                                    checked={field.value?.includes(user.id)}
                                                                    onCheckedChange={(checked) => {
                                                                        return checked
                                                                            ? field.onChange([...field.value, user.id])
                                                                            : field.onChange(
                                                                                field.value?.filter(
                                                                                    (value) => value !== user.id
                                                                                )
                                                                            )
                                                                    }}
                                                                />
                                                            </FormControl>
                                                            <div className="flex-1">
                                                                <div className="flex items-center space-x-3">
                                                                    <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                                        <span className="text-lg">👤</span>
                                                                    </div>
                                                                    <div>
                                                                        <h3 className="font-semibold text-gray-900 dark:text-white">
                                                                            {user.fullName}
                                                                        </h3>
                                                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                            @{user.username}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                                                                    {user.bio}
                                                                </p>
                                                                <div className="flex flex-wrap gap-1 mt-2">
                                                                    {user.interests.slice(0, 3).map((interest) => (
                                                                        <span
                                                                            key={interest}
                                                                            className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full"
                                                                        >
                                                                            {interest.replace('-', ' ')}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </FormItem>
                                                    )
                                                }}
                                            />
                                        ))}
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-between items-center">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => router.push("/onboarding/interests")}
                            >
                                Back
                            </Button>
                            <div className="flex space-x-3">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={handleSkip}
                                >
                                    Skip
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    loading={loading}
                                >
                                    Continue
                                </Button>
                            </div>
                        </div>
                    </form>
                </Form>

         
            </div>
        </div>
    )
} 
