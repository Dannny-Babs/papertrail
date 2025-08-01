'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useOnboarding } from '@/lib/onboarding-context'
import { getCurrentUser } from '@/lib/auth'
import ProfileForm from '@/components/onboarding/ProfileForm'
import InterestsForm from '@/components/onboarding/InterestsForm'
import PeersForm from '@/components/onboarding/PeersForm'
import OnboardingComplete from '@/components/onboarding/OnboardingComplete'
import Image from 'next/image'

export default function OnboardingPage() {
  const { step } = useOnboarding()
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function checkAuth() {
      try {
        const currentUser = await getCurrentUser()
        if (!currentUser) {
          router.push('/signup')
          return
        }
      } catch (error) {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center max-w-2xl mx-auto">
        <div className="w-full">
          <div className="h-8  mb-8 rounded bg-gray-200 relative overflow-hidden">
            <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" style={{
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s infinite linear'
            }} />
          </div>
          <div className="mb-6">
            <div className="h-4  mb-2 rounded bg-gray-200 relative overflow-hidden">
              <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" style={{
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite linear'
              }} />
            </div>
            <div className="h-2 w-full rounded bg-gray-200 relative overflow-hidden">
              <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" style={{
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite linear'
              }} />
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-10 w-full rounded bg-gray-200 relative overflow-hidden">
              <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" style={{
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite linear'
              }} />
            </div>
            <div className="h-10 w-full rounded bg-gray-200 relative overflow-hidden">
              <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" style={{
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite linear'
              }} />
            </div>
            <div className="h-10 w-full rounded bg-gray-200 relative overflow-hidden">
              <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" style={{
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.5s infinite linear'
              }} />
            </div>
          </div>
        </div>
        <style jsx global>{`
          @keyframes shimmer {
            0% {
              background-position: -200% 0;
            }
            100% {
              background-position: 200% 0;
            }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
       <Image src="/images/wordmark.svg" alt="Logo" width={100} height={100} className="w-40 mb-8" />
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-[#382719]">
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
            className="bg-[#382719] h-2 rounded-full transition-all duration-300"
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