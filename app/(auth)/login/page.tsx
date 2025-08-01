'use client'
import Image from "next/image";
import { useState } from 'react'
import { supabase } from '@/app/lib/supabase'
import { useRouter } from 'next/navigation'
import Button from '@/app/components/ui/button'

export default function Login() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        try {
            const { error } = await supabase.auth.signInWithOtp({
                email,
                options: {
                    shouldCreateUser: true, // This handles signup too
                },
            })

            if (error) throw error

            setMessage('Check your email for the login code!')
            router.push(`/auth/verify?email=${encodeURIComponent(email)}`)
        } catch (error: unknown) {
            setMessage('Error: ' + (error instanceof Error ? error.message : 'Unknown error'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex h-screen bg-white w-full">
            <div className="bg-[#F8F1ED] border-r border-[#817E73] w-1/3 flex flex-col py-16 gap-16 overflow-hidden">
                <h2 className="text-4xl font-semibold p-8 text-[#5F4632] leading-12 flex-shrink-0">Discover, organize and discuss research papers with your peers.</h2>
                <div className="flex-1 relative">
                    <Image src="/images/login.png" alt="Login Image" width={1000} height={1000} className="w-full  object-cover" />
                </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-8 flex-1 p-16 w-full">
                <div className="flex flex-col items-start justify-center gap-12 w-1/2 mx-auto">
                    <Image src="/images/wordmark.svg" alt="Logo" width={400} height={100} className="w-40" />
                    <div className="flex flex-col items-start justify-center gap-2">
                        <h1 className="text-4xl tracking-tight font-semibold text-[#382719] ">Welcome Back!</h1>
                        <p className="text-base text-stone-500">Enter your email to continue</p>
                    </div>
                    <form onSubmit={handleLogin} className="w-full gap-4 space-y-4">
                        <div className="flex flex-col items-start justify-center gap-2">
                            <label htmlFor="email" className="text-sm text-stone-600">Email</label>
                            <input type="email" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border-[1.5px] border-gray-200 rounded-lg" />

                        </div>
                        <Button type="submit" disabled={loading}  loading={loading} className="w-full h-12">Login</Button>

                    </form>
                    {message && <p>{message}</p>}
                </div>
            </div>
        </div>
    )
}