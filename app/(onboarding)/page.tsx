"use client";

import { useRouter } from "next/navigation";

export default function OnboardingWelcome() {
    const router = useRouter();

    const handleContinue = () => {
        // Navigate to the next step in onboarding (profile setup)
        router.push("/onboarding/profile");
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-8">
            <div className="max-w-2xl mx-auto text-center">
                {/* Welcome Header */}
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                        Welcome to PaperTrail
                    </h1>
                    <div className="w-24 h-1 bg-blue-600 mx-auto mb-8 rounded-full"></div>
                </div>

                {/* Value Proposition */}
                <div className="mb-12">
                    <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
                        Discover, organize and discuss research papers with your peers.
                    </p>
                    <p className="text-lg text-gray-500 dark:text-gray-400 leading-relaxed">
                        Join a community of students, researchers, and curious minds who are passionate about academic discovery.
                    </p>
                </div>

                {/* What you'll get */}
                <div className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <div className="text-3xl mb-3">📚</div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Organize Your Research</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Keep track of papers you want to read, are reading, or have completed.</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <div className="text-3xl mb-3">👥</div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Connect with Peers</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Follow other researchers and discover papers through your network.</p>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
                        <div className="text-3xl mb-3">💬</div>
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Share Insights</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Rate papers, write reviews, and discuss findings with the community.</p>
                    </div>
                </div>

                {/* Call to Action */}
                <button
                    onClick={handleContinue}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-8 rounded-full text-lg transition-colors duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                    Continue
                </button>

                {/* Progress indicator */}
                <div className="mt-8 flex justify-center">
                    <div className="flex space-x-2">
                        <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                        <div className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    );
} 
