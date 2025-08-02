import { OnboardingProvider } from '@/lib/onboarding-context'
import Image from 'next/image'

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <OnboardingProvider>
      <div className=" h-full md:h-screen bg-white flex ">
        <div className="bg-[#F8F1ED] border-r border-[#817E73] w-1/3  flex-col py-16 gap-12 overflow-hidden hidden md:flex" >
          <h2 className="text-4xl font-semibold p-8 text-[#5F4632] leading-14 flex-shrink-0 font-serif tracking-tight">Discover, organize and discuss research papers with your peers.</h2>
          <div className="flex-1 relative">
            <Image src="/images/login.png" alt="Login Image" width={1000} height={1000} className="w-full object-cover" />
          </div>
        </div>
        <div className="flex flex-col items-start justify-start md:justify-center gap-12 md:flex-1 px-4 py-16 md:py-0 md:px-16  w-full">
         
          {children}
        </div>
      </div>
    </OnboardingProvider>
  )
}