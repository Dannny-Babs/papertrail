'use client'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useState, useEffect } from "react"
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
import { useOnboarding } from "@/lib/onboarding-context"
import { checkUsernameAvailable, saveProfile } from "@/lib/onboarding"
import { getCurrentUser } from "@/lib/auth"

const FormSchema = z.object({
    full_name: z.string().min(1, {
        message: "Full name is required.",
    }),
    username: z.string().min(3, {
        message: "Username must be at least 3 characters.",
    }).regex(/^[a-zA-Z0-9_-]+$/, {
        message: "Username can only contain letters, numbers, hyphens, and underscores.",
    }),
    school: z.string().min(1, {
        message: "School/Institution is required.",
    }),
    degree: z.string().min(1, {
        message: "Degree/Field is required.",
    }),
})

export default function ProfileForm() {
 
    const { updateData, setStep } = useOnboarding()
    const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
    const [checkingUsername, setCheckingUsername] = useState(false)

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            full_name: "",
            username: "",
            school: "",
            degree: "",
        },
    })

    const username = form.watch("username")

    // Check username availability
    useEffect(() => {
        const checkUsername = async () => {
            if (username.length < 3) {
                setUsernameAvailable(null)
                return
            }

            setCheckingUsername(true)
            try {
                const available = await checkUsernameAvailable(username)
                setUsernameAvailable(available)
            } catch  {
                setUsernameAvailable(null)
                toast.error("An error occurred while checking username availability.")
            } finally {
                setCheckingUsername(false)
            }
        }

        const debounce = setTimeout(checkUsername, 500)
        return () => clearTimeout(debounce)
    }, [username])

    const handleSubmit = async (data: z.infer<typeof FormSchema>) => {
        // Check if username is available before submitting
        if (usernameAvailable === false) {
            toast.error("Username is already taken. Please choose a different one.")
            return
        }

        if (checkingUsername) {
            toast.error("Please wait while we check username availability.")
            return
        }

        try {
            // TODO: Save profile data to Supabase
            const user = await getCurrentUser()
            if (!user) {
                toast.error("User not found")
                return
            }
            await saveProfile(user.id, {
                email: user.email || "",  
                username: data.username,
                fullName: data.full_name,
                school: data.school,
                degree: data.degree,
            })
            toast.success("Profile updated successfully!")

            updateData({
                full_name: data.full_name,
                username: data.username,
                school: data.school,
                degree: data.degree,
            })
            setStep(2)
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to update profile: ${errorMessage}`)
        }
    }

    return (
        <div className=" w-full">
          
                <div className="w-full">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            Let&apos;s set up your profile
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300">
                            This information helps other researchers find and connect with you.
                        </p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                            {/* Full Name */}
                            <FormField
                                control={form.control}
                                name="full_name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-medium text-stone-600">
                                            Full Name *
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="Grace Hopper"
                                                className="w-full p-3 border-[1.25px] border-gray-200 rounded-lg h-11 shadow-none placeholder:text-stone-400"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Username */}
                            <FormField
                                control={form.control}
                                name="username"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Username *
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="grad-grace"
                                                className="w-full p-3 border-[1.25px] border-gray-200 rounded-lg h-11 shadow-none placeholder:text-gray-400"
                                                {...field}
                                                onChange={(e) => field.onChange(e.target.value.toLowerCase())}
                                            />
                                        </FormControl>
                                        {checkingUsername && (
                                            <p className="mt-1 text-sm text-stone-500">Checking availability...</p>
                                        )}
                                        {usernameAvailable === true && (
                                            <span className="mt-1 text-sm text-green-600 flex flex-row items-center gap-2">
                                                <span className="text-green-600">
                                                    <span className="w-2 h-2 bg-green-600 shadow-sm shadow-green-700 animate-pulse rounded-full inline-block"></span>
                                                </span>
                                                Username available
                                            </span>
                                        )}
                                        {usernameAvailable === false && (
                                            <p className="mt-1 text-sm text-red-600">Username is taken</p>
                                        )}
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* School */}
                            <FormField
                                control={form.control}
                                name="school"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            School/Institution *
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="University of Toronto"
                                                className="w-full p-3 border-[1.25px] border-gray-200 rounded-lg h-11 shadow-none placeholder:text-gray-400"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {/* Degree */}
                            <FormField
                                control={form.control}
                                name="degree"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Degree/Field of Study *
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                placeholder="PhD in Computer Science"
                                                className="w-full p-3 border-[1.25px] border-gray-200 rounded-lg h-11 shadow-none placeholder:text-gray-400"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                        

                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    disabled={checkingUsername}
                                    className="bg-[#382719] hover:bg-[#382719]/90 text-white px-6 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
                                >
                                    Continue
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>

       
        </div>
    )
} 
