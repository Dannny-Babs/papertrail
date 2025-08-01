"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";
import { checkOnboardingStatus } from "@/lib/onboarding";
import Image from "next/image";
export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthAndOnboarding = async () => {
      try {
        const user = await getCurrentUser();

        if (!user) {
          // User is not authenticated, redirect to login
          router.push("/login");
          return;
        }

        // Check onboarding status
        const onboardingStatus = await checkOnboardingStatus(user);

        if (!onboardingStatus.isComplete) {
          // User needs to complete onboarding
          router.push("/");
          return;
        }

        // User is authenticated and has completed onboarding
        // Redirect to main app
        router.push("/home");

      } catch (error) {
        console.error("Error checking auth status:", error);
        // On error, redirect to login
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    checkAuthAndOnboarding();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Image src="/images/wordmark.svg" alt="Logo" width={400} height={100} className="w-40 animate-pulse mb-4" />
        </div>
      </div>
    );
  }

  return null;
}
