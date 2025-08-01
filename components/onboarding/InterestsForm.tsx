"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState } from "react"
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
    interests: z.array(z.string()).min(1, {
        message: "Please select at least one topic of interest.",
    }),
})

// Using the RESEARCH_INTERESTS from types
const RESEARCH_INTERESTS = [
    'Machine Learning',
    'Artificial Intelligence',
    'Computer Vision',
    'Natural Language Processing',
    'Robotics',
    'Cybersecurity',
    'Data Science',
    'Bioinformatics',
    'Quantum Computing',
    'Human-Computer Interaction',
    'Software Engineering',
    'Distributed Systems',
    'Computational Biology',
    'Neuroscience',
    'Climate Science',
    'Materials Science',
    'Physics',
    'Chemistry',
    'Mathematics',
    'Statistics',
    'Psychology',
    'Sociology',
    'Economics',
    'Public Health',
    'Medicine',
    'Genetics',
    'Biochemistry',
    'Environmental Science',
    'Astronomy',
    'Geology'
]

export default function InterestsForm() {
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const router = useRouter()
    const { setStep } = useOnboarding()
    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            interests: [],
        },
    })

    const selectedInterests = form.watch("interests")
    const filteredInterests = RESEARCH_INTERESTS.filter(interest =>
        interest.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const toggleInterest = (interest: string) => {
        const currentInterests = form.getValues("interests")
        if (currentInterests.includes(interest)) {
            form.setValue("interests", currentInterests.filter(i => i !== interest))
        } else {
            form.setValue("interests", [...currentInterests, interest])
        }
    }

    const clearAllInterests = () => {
        form.setValue("interests", [])
    }

    const handleSubmit = async (data: z.infer<typeof FormSchema>) => {
        setLoading(true)

        try {
            // TODO: Save interests to Supabase
            console.log("Selected interests:", data.interests)
            toast.success("Interests saved successfully!")

            // Navigate to next step
            setStep(3)
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to save interests: ${errorMessage}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="w-full">
            <div className="w-full">
                <div className="w-full">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            What topics interest you?
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300">
                            Select your research interests to help us recommend relevant papers and connect you with like-minded researchers.
                        </p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                            {/* Search */}
                            <div className="mb-6">
                                <Input
                                    type="text"
                                    placeholder="Search interests..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full p-3 border-[1.25px] border-gray-200 rounded-lg h-11 shadow-none placeholder:text-gray-400"
                                />
                            </div>

                            {/* Selected Count */}
                            <div className="mb-4">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {selectedInterests.length} interest{selectedInterests.length !== 1 ? 's' : ''} selected
                                    {selectedInterests.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={clearAllInterests}
                                            className="ml-2 text-indigo-600 hover:underline text-sm"
                                        >
                                            Clear all
                                        </button>
                                    )}
                                </p>
                            </div>

                            {/* Selected Interests */}
                            {selectedInterests.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Selected:</h3>
                                    <div className="flex flex-wrap gap-2 ">
                                        {selectedInterests.map(interest => (
                                            <span
                                                key={interest}
                                                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200"
                                            >
                                                {interest}
                                                <button
                                                    type="button"
                                                    onClick={() => toggleInterest(interest)}
                                                    className="ml-2 text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200"
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Interest Grid */}
                            <FormField
                                control={form.control}
                                name="interests"
                                render={() => (
                                    <FormItem>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8 max-h-[250px] overflow-y-auto">
                                            {filteredInterests.map(interest => {
                                                const isSelected = selectedInterests.includes(interest)
                                                return (
                                                    <button
                                                        key={interest}
                                                        type="button"
                                                        onClick={() => toggleInterest(interest)}
                                                        className={`p-3 text-left text-sm rounded-md border transition-all ${isSelected
                                                                ? 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-900 dark:border-indigo-700 dark:text-indigo-200'
                                                                : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
                                                            }`}
                                                    >
                                                        <span className="flex items-center">
                                                            <span className={`w-4 h-4 rounded border mr-2 flex items-center justify-center ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300 dark:border-gray-500'
                                                                }`}>
                                                                {isSelected && (
                                                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                                    </svg>
                                                                )}
                                                            </span>
                                                            {interest}
                                                        </span>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {filteredInterests.length === 0 && searchTerm && (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    No interests found matching &quot;{searchTerm}&quot;
                                </div>
                            )}

                            <div className="flex justify-between">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => setStep(1)}
                                >
                                    ← Back
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading || selectedInterests.length === 0}
                                    loading={loading}
                                >
                                    Continue
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
            </div>
        </div>
    )
} 
