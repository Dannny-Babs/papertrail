'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function ProfileForm() {
    const router = useRouter()
    const [formData, setFormData] = useState({
        full_name: '',
        username: '',
        school: '',
        degree: '',
    })
    const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null)
    const [checkingUsername, setCheckingUsername] = useState(false)
    const [errors, setErrors] = useState<Record<string, string>>({})

    // Check username availability
    useEffect(() => {
        const checkUsername = async () => {
            if (formData.username.length < 3) {
                setUsernameAvailable(null)
                return
            }

            setCheckingUsername(true)
            try {
                // TODO: Implement checkUsernameAvailable function
                // const available = await checkUsernameAvailable(formData.username)
                // setUsernameAvailable(available)

                // For now, simulate availability check
                const available = Math.random() > 0.5
                setUsernameAvailable(available)
            } catch (error) {
                setUsernameAvailable(null)
            } finally {
                setCheckingUsername(false)
            }
        }

        const debounce = setTimeout(checkUsername, 500)
        return () => clearTimeout(debounce)
    }, [formData.username])

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }))
        }
    }

    const validateForm = () => {
        const newErrors: Record<string, string> = {}

        if (!formData.full_name.trim()) {
            newErrors.full_name = 'Full name is required'
        }

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required'
        } else if (formData.username.length < 3) {
            newErrors.username = 'Username must be at least 3 characters'
        } else if (!/^[a-zA-Z0-9_-]+$/.test(formData.username)) {
            newErrors.username = 'Username can only contain letters, numbers, hyphens, and underscores'
        } else if (usernameAvailable === false) {
            newErrors.username = 'Username is already taken'
        }

        if (!formData.school.trim()) {
            newErrors.school = 'School/Institution is required'
        }

        if (!formData.degree.trim()) {
            newErrors.degree = 'Degree/Field is required'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleNext = () => {
        if (validateForm()) {
            // TODO: Save profile data to Supabase
            console.log("Profile data:", formData)
            toast.success("Profile updated successfully!")

            // Navigate to next step
            router.push("/onboarding/interests")
        }
    }

    return (
        <div className="min-h-screen  flex items-center justify-center p-8">
            <div className=" mx-auto w-full">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-8">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            Let&apos;s set up your profile
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300">
                            This information helps other researchers find and connect with you.
                        </p>
                    </div>

                    <div className="space-y-6">
                        {/* Full Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Full Name *
                            </label>
                            <input
                                type="text"
                                value={formData.full_name}
                                onChange={(e) => handleInputChange('full_name', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.full_name ? 'border-red-300' : 'border-gray-300'
                                    }`}
                                placeholder="e.g., Grace Hopper"
                            />
                            {errors.full_name && (
                                <p className="mt-1 text-sm text-red-600">{errors.full_name}</p>
                            )}
                        </div>

                        {/* Username */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Username *
                            </label>
                            <input
                                type="text"
                                value={formData.username}
                                onChange={(e) => handleInputChange('username', e.target.value.toLowerCase())}
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.username ? 'border-red-300' : 'border-gray-300'
                                    }`}
                                placeholder="e.g., grad-grace"
                            />
                            {checkingUsername && (
                                <p className="mt-1 text-sm text-gray-500">Checking availability...</p>
                            )}
                            {usernameAvailable === true && (
                                <p className="mt-1 text-sm text-green-600">✓ Username available</p>
                            )}
                            {usernameAvailable === false && (
                                <p className="mt-1 text-sm text-red-600">Username is taken</p>
                            )}
                            {errors.username && (
                                <p className="mt-1 text-sm text-red-600">{errors.username}</p>
                            )}
                        </div>

                        {/* School */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                School/Institution *
                            </label>
                            <input
                                type="text"
                                value={formData.school}
                                onChange={(e) => handleInputChange('school', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.school ? 'border-red-300' : 'border-gray-300'
                                    }`}
                                placeholder="e.g., University of Toronto"
                            />
                            {errors.school && (
                                <p className="mt-1 text-sm text-red-600">{errors.school}</p>
                            )}
                        </div>

                        {/* Degree */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Degree/Field of Study *
                            </label>
                            <input
                                type="text"
                                value={formData.degree}
                                onChange={(e) => handleInputChange('degree', e.target.value)}
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errors.degree ? 'border-red-300' : 'border-gray-300'
                                    }`}
                                placeholder="e.g., PhD in Computer Science"
                            />
                            {errors.degree && (
                                <p className="mt-1 text-sm text-red-600">{errors.degree}</p>
                            )}
                        </div>

                        {/* Avatar Upload (Optional) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Profile Picture (Optional)
                            </label>
                            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md p-6 text-center">
                                <p className="text-gray-500 dark:text-gray-400">Avatar upload coming soon</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={handleNext}
                            disabled={checkingUsername}
                            className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors"
                        >
                            Next: Your Interests →
                        </button>
                    </div>
                </div>

                {/* Progress indicator */}
                <div className="mt-8 flex justify-center">
                    <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    )
} 
