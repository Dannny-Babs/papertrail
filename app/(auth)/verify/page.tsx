"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";


import Button from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp"
import { verifyOTP } from "@/app/lib/auth"
import Image from "next/image"

const FormSchema = z.object({
    pin: z.string().min(6, {
        message: "Your one-time password must be 6 characters.",
    }),
})

export default function Verify() {
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const router = useRouter()
    const searchParams = useSearchParams()
    const email = searchParams.get('email')

    const form = useForm<z.infer<typeof FormSchema>>({
        resolver: zodResolver(FormSchema),
        defaultValues: {
            pin: "",
        },
    })

    async function onSubmit(data: z.infer<typeof FormSchema>) {
        setLoading(true)

        if (!email) {
            toast.error("Email not found. Please try logging in again.")
            setLoading(false)
            return
        }

        try {
            toast.success("Verifying your code...")

            await verifyOTP(decodeURIComponent(email), data.pin)
            toast.success("Email verified successfully!")
            router.push("/")
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Verification failed: ${errorMessage}`)
            console.error("OTP verification error:", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex h-screen bg-white w-full">
            <div className="bg-[#F8F1ED] border-r border-[#817E73] w-1/3 flex flex-col py-16 gap-16 overflow-hidden">
                <h2 className="text-4xl font-semibold p-8 text-[#5F4632] leading-12 tracking-tight flex-shrink-0">Discover, organize and discuss research papers with your peers.</h2>
                <div className="flex-1 relative">
                    <Image src="/images/login.png" alt="Login Image" width={1000} height={1000} className="w-full object-cover" />
                </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-8 flex-1 p-16 w-full">
                <div className="flex flex-col items-start justify-center gap-12 w-1/2 mx-auto">
                    <Image src="/images/wordmark.svg" alt="Logo" width={400} height={100} className="w-40" />
                    <div className="flex flex-col items-start justify-center gap-2">
                        <h1 className="text-4xl tracking-tight font-semibold text-[#382719]">Verify your email</h1>
                        <p className="text-base text-stone-500">We sent a verification code to <span className="font-semibold">{email}</span>, check your inbox.</p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6">
                            <FormField
                                control={form.control}
                                name="pin"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-sm text-stone-600">Verification Code</FormLabel>
                                        <FormControl>
                                            <InputOTP maxLength={6} {...field}>
                                                <InputOTPGroup className="flex flex-row items-center justify-center gap-2">
                                                    <InputOTPSlot index={0} className="border-[1.5px] border-gray-200 rounded-lg h-12 w-12" />
                                                    <InputOTPSlot index={1} className="border-[1.5px] border-gray-200 rounded-lg h-12 w-12" />
                                                    <InputOTPSlot index={2} className="border-[1.5px] border-gray-200 rounded-lg h-12 w-12" />
                                                    <InputOTPSlot index={3} className="border-[1.5px] border-gray-200 rounded-lg h-12 w-12" />
                                                    <InputOTPSlot index={4} className="border-[1.5px] border-gray-200 rounded-lg h-12 w-12" />
                                                    <InputOTPSlot index={5} className="border-[1.5px] border-gray-200 rounded-lg h-12 w-12" />
                                                </InputOTPGroup>
                                            </InputOTP>
                                        </FormControl>
                                        <FormDescription>
                                            Enter the 6-digit code sent to your email.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button type="submit" disabled={loading} loading={loading} className="w-full h-12">
                                {loading ? 'Verifying...' : 'Verify Email'}
                            </Button>
                        </form>
                    </Form>

                    {message && <p className="text-sm text-green-600">{message}</p>}
                    {error && <p className="text-sm text-red-600">{error}</p>}
                </div>
            </div>
        </div>
    )
}