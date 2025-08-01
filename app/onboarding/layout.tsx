import { OnboardingProvider } from '@/lib/onboarding-context'
import Image from 'next/image'

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OnboardingProvider>
      <div className="min-h-screen bg-white flex flex-row items-center justify-center">
        <div className="bg-[#F8F1ED] border-r border-[#817E73] w-1/3 flex flex-col py-16 gap-16 overflow-hidden">
          <h2 className="text-4xl font-semibold p-8 text-[#5F4632] leading-12 flex-shrink-0">Discover, organize and discuss research papers with your peers.</h2>
          <div className="flex-1 relative">
            <Image src="/images/login.png" alt="Login Image" width={1000} height={1000} className="w-full object-cover" />
          </div>
        </div>
        <div className="flex flex-col items-center justify-center gap-8 flex-1 p-16 w-full">
          {children}
        </div>
      </div>
    </OnboardingProvider>
  )
}