"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import Image from "next/image"
import Link from "next/link"
import { useState } from 'react'
import { supabase } from '@/app/lib/supabase'
import { useRouter } from 'next/navigation'

import Button from '@/components/ui/button'
import { Input } from "@/components/ui/input"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"

const FormSchema = z.object({
    email: z.string().email({
        message: "Please enter a valid email address.",
    }),
})

export default function LoginForm() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            email: "",
        },
    })

    const handleLogin = async (data: z.infer<typeof FormSchema>) => {
        setLoading(true)

        try {
            const { error } = await supabase.auth.signInWithOtp({
                email: data.email,
                options: {
                    shouldCreateUser: true, // This handles signup too
                },
            })

            if (error) throw error

            toast.success("Check your email for the login code!")
            router.push(`/verify?email=${encodeURIComponent(data.email)}`)
        } catch (error: unknown) {
            toast.error('Error: ' + (error instanceof Error ? error.message : 'Unknown error'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex flex-col items-start justify-center gap-12 w-1/2 mx-auto">
            <Image src="/images/wordmark.svg" alt="Logo" width={400} height={100} className="w-40" />
            <div className="flex flex-col items-start justify-center gap-2">
                <h1 className="text-4xl tracking-tight font-semibold text-[#382719]">Welcome Back!</h1>
                <p className="text-base text-stone-500">Enter your email to continue</p>
            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleLogin)} className="w-full space-y-4">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-sm text-stone-600">Email</FormLabel>
                                <FormControl>
                                    <Input
                                        type="email"
                                        placeholder="Enter your email"
                                        className="w-full p-3 border-[1.5px] border-gray-200 rounded-lg h-12"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <Button type="submit" disabled={loading} loading={loading} className="w-full h-12">
                        Login
                    </Button>

                    <div className="flex flex-row items-center justify-between gap-4">
                        <hr className="w-full border-stone-200" />
                        <p className="text-sm text-stone-500">Or</p>
                        <hr className="w-full border-stone-200" />
                    </div>

                    <Button type="button" variant="secondary" className="w-full h-12 flex flex-row items-center justify-center gap-2">
                        <Image
                            src="https://yt3.googleusercontent.com/2eI1TjX447QZFDe6R32K0V2mjbVMKT5mIfQR-wK5bAsxttS_7qzUDS1ojoSKeSP0NuWd6sl7qQ=s900-c-k-c0x00ffffff-no-rj"
                            alt="Google"
                            width={35}
                            height={35}
                        />
                        Login with Google
                    </Button>

                    <p className="text-sm text-stone-500">
                        Don&apos;t have an account? <Link href="/signup" className="text-[#382719] font-semibold">Sign up</Link>
                    </p>
                </form>
            </Form>
        </div>
    )
} 