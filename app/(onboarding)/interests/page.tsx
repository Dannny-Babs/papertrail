"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState } from "react"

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
    interests: z.array(z.string()).min(3, {
        message: "Please select at least 3 topics of interest.",
    }),
})

const availableInterests = [
    { id: "computer-science", label: "Computer Science", icon: "💻" },
    { id: "biology", label: "Biology", icon: "🧬" },
    { id: "physics", label: "Physics", icon: "⚛️" },
    { id: "chemistry", label: "Chemistry", icon: "🧪" },
    { id: "mathematics", label: "Mathematics", icon: "📐" },
    { id: "psychology", label: "Psychology", icon: "🧠" },
    { id: "economics", label: "Economics", icon: "📊" },
    { id: "medicine", label: "Medicine", icon: "🏥" },
    { id: "engineering", label: "Engineering", icon: "⚙️" },
    { id: "environmental-science", label: "Environmental Science", icon: "🌱" },
    { id: "neuroscience", label: "Neuroscience", icon: "🧬" },
    { id: "artificial-intelligence", label: "Artificial Intelligence", icon: "🤖" },
    { id: "data-science", label: "Data Science", icon: "📈" },
    { id: "machine-learning", label: "Machine Learning", icon: "🎯" },
    { id: "robotics", label: "Robotics", icon: "🤖" },
]

export default function InterestsSetup() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            interests: [],
        },
    })

    const handleSubmit = async (data: z.infer<typeof FormSchema>) => {
        setLoading(true)

        try {
            // TODO: Save interests to Supabase
            console.log("Selected interests:", data.interests)
            toast.success("Interests saved successfully!")

            // Navigate to next step
            router.push("/onboarding/peers")
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to save interests: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-8">
            <div className="max-w-2xl mx-auto w-full">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        What interests you?
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300">
                        Select at least 3 topics to help us personalize your experience
                    </p>
                </div>

                {/* Interests Grid */}
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="interests"
                            render={() => (
                                <FormItem>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {availableInterests.map((interest) => (
                                            <FormField
                                                key={interest.id}
                                                control={form.control}
                                                name="interests"
                                                render={({ field }) => {
                                                    return (
                                                        <FormItem
                                                            key={interest.id}
                                                            className="flex flex-row items-start space-x-3 space-y-0"
                                                        >
                                                            <FormControl>
                                                                <Checkbox
                                                                    checked={field.value?.includes(interest.id)}
                                                                    onCheckedChange={(checked) => {
                                                                        return checked
                                                                            ? field.onChange([...field.value, interest.id])
                                                                            : field.onChange(
                                                                                field.value?.filter(
                                                                                    (value) => value !== interest.id
                                                                                )
                                                                            )
                                                                    }}
                                                                />
                                                            </FormControl>
                                                            <FormLabel className="text-sm font-normal cursor-pointer flex items-center space-x-2">
                                                                <span className="text-lg">{interest.icon}</span>
                                                                <span>{interest.label}</span>
                                                            </FormLabel>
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
                                onClick={() => router.push("/onboarding/profile")}
                            >
                                Back
                            </Button>
                            <Button
                                type="submit"
                                disabled={loading}
                                loading={loading}
                            >
                                Continue
                            </Button>
                        </div>
                    </form>
                </Form>

                {/* Progress indicator */}
                <div className="mt-8 flex justify-center">
                    <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    )
} 
