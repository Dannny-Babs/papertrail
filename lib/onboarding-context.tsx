'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { OnboardingData } from '@/app/types/onboarding'

interface OnboardingContextType {
  step: number
  data: Partial<OnboardingData>
  setStep: (step: number) => void
  updateData: (newData: Partial<OnboardingData>) => void
  resetData: () => void
}

const OnboardingContext = createContext<OnboardingContextType | null>(null)

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<Partial<OnboardingData>>({
    interests: []
  })

  const updateData = (newData: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...newData }))
  }

  const resetData = () => {
    setData({ interests: [] })
    setStep(1)
  }

  return (
    <OnboardingContext.Provider value={{
      step,
      data,
      setStep,
      updateData,
      resetData
    }}>
      {children}
    </OnboardingContext.Provider>
  )
}

export function useOnboarding() {
  const context = useContext(OnboardingContext)
  if (!context) {
    throw new Error('useOnboarding must be used within OnboardingProvider')
  }
  return context
}