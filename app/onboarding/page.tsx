'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useOnboarding } from '@/lib/onboarding-context'
import { getCurrentUser } from '@/lib/auth'
import ProfileForm from '@/components/onboarding/ProfileForm'
import InterestsForm from '@/components/onboarding/InterestsForm'
import PeersForm from '@/components/onboarding/PeersForm'
import OnboardingComplete from '@/components/onboarding/OnboardingComplete'

export default function OnboardingPage() {
  const { step } = useOnboarding()
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function checkAuth() {
      try {
        const currentUser = await getCurrentUser()
        if (!currentUser) {
          router.push('/auth/login')
          return
        }
      } catch (error) {
        router.push('/auth/login')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto  flex-1 h-full">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-indigo-600">
            Step {step} of 4
          </span>
          <span className="text-sm text-gray-500">
            {step === 1 && 'Your Profile'}
            {step === 2 && 'Your Interests'}
            {step === 3 && 'Find Your Peers'}
            {step === 4 && 'Complete'}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      {step === 1 && <ProfileForm />}
      {step === 2 && <InterestsForm />}
      {step === 3 && <PeersForm />}
      {step === 4 && <OnboardingComplete />}
    </div>
  )
}