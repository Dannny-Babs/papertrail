"use client"

import { useState } from "react"
import { BookOpen, Clock, CheckCircle, TrendingUp, Calendar, Target, Award } from "lucide-react"
import Button from "@/components/ui/button"
import { ProgressBar } from "@/components/progress-bar"
import PaperCard from "@/components/dashboard/PaperCard"
import Link from "next/link"

interface ReadingProgress {
    id: string
    title: string
    authors: string
    progress: number
    startDate: string
    lastRead: string
    targetDate?: string
    isCompleted: boolean
    rating?: number
    year: number
}

interface ReadingStats {
    totalPapers: number
    completedPapers: number
    inProgressPapers: number
    averageProgress: number
    readingStreak: number
    thisWeekPages: number
    thisMonthPages: number
}

export default function ReadingProgressPage() {
    const [selectedFilter, setSelectedFilter] = useState<"all" | "in-progress" | "completed">("all")

    // Mock data - replace with real data
    const readingProgress: ReadingProgress[] = [
        {
            id: "progress-1",
            title: "Attention Is All You Need",
            authors: "Vaswani et al.",
            progress: 75,
            startDate: "2024-01-10",
            lastRead: "2024-01-15",
            targetDate: "2024-01-20",
            isCompleted: false,
            rating: 4.8,
            year: 2017
        },
        {
            id: "progress-2",
            title: "BERT: Pre-training of Deep Bidirectional Transformers",
            authors: "Devlin et al.",
            progress: 100,
            startDate: "2024-01-05",
            lastRead: "2024-01-12",
            isCompleted: true,
            rating: 4.7,
            year: 2018
        },
        {
            id: "progress-3",
            title: "GPT-4 Technical Report",
            authors: "OpenAI",
            progress: 25,
            startDate: "2024-01-15",
            lastRead: "2024-01-16",
            targetDate: "2024-01-25",
            isCompleted: false,
            rating: 4.9,
            year: 2023
        },
        {
            id: "progress-4",
            title: "Scaling Laws for Neural Language Models",
            authors: "Kaplan et al.",
            progress: 45,
            startDate: "2024-01-08",
            lastRead: "2024-01-14",
            targetDate: "2024-01-22",
            isCompleted: false,
            rating: 4.6,
            year: 2020
        }
    ]

    const stats: ReadingStats = {
        totalPapers: 12,
        completedPapers: 3,
        inProgressPapers: 4,
        averageProgress: 68,
        readingStreak: 7,
        thisWeekPages: 45,
        thisMonthPages: 180
    }

    const filteredProgress = readingProgress.filter(item => {
        if (selectedFilter === "in-progress") return !item.isCompleted && item.progress > 0
        if (selectedFilter === "completed") return item.isCompleted
        return true
    })

    const handleUpdateProgress = (paperId: string, newProgress: number) => {
        console.log("Updating progress for paper:", paperId, "to", newProgress)
        // TODO: Update progress in database
    }

    const handleMarkComplete = (paperId: string) => {
        console.log("Marking paper as complete:", paperId)
        // TODO: Mark paper as complete in database
    }

    return (
        <div className="min-h-screen bg-[#FBFAF9]">
            {/* Header */}
            <div className="bg-white border-b border-[#F1F0EF] px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard/library">
                            <Button variant="secondary" className="flex items-center gap-2">
                                <BookOpen size={16} />
                                Back to Library
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-semibold text-[#5F4632]">Reading Progress</h1>
                            <p className="text-sm text-gray-600 mt-1">
                                Track your reading progress and statistics
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="px-6 py-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <BookOpen size={20} className="text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Total Papers</p>
                                <p className="text-2xl font-semibold text-[#5F4632]">{stats.totalPapers}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <CheckCircle size={20} className="text-green-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Completed</p>
                                <p className="text-2xl font-semibold text-[#5F4632]">{stats.completedPapers}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <Clock size={20} className="text-orange-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">In Progress</p>
                                <p className="text-2xl font-semibold text-[#5F4632]">{stats.inProgressPapers}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <TrendingUp size={20} className="text-purple-600" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Avg Progress</p>
                                <p className="text-2xl font-semibold text-[#5F4632]">{stats.averageProgress}%</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Additional Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                        <div className="flex items-center gap-3 mb-3">
                            <Award size={20} className="text-yellow-600" />
                            <h3 className="font-semibold text-[#5F4632]">Reading Streak</h3>
                        </div>
                        <p className="text-3xl font-bold text-[#5F4632]">{stats.readingStreak} days</p>
                        <p className="text-sm text-gray-600">Keep it up!</p>
                    </div>

                    <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                        <div className="flex items-center gap-3 mb-3">
                            <Calendar size={20} className="text-blue-600" />
                            <h3 className="font-semibold text-[#5F4632]">This Week</h3>
                        </div>
                        <p className="text-3xl font-bold text-[#5F4632]">{stats.thisWeekPages} pages</p>
                        <p className="text-sm text-gray-600">Pages read this week</p>
                    </div>

                    <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                        <div className="flex items-center gap-3 mb-3">
                            <Target size={20} className="text-green-600" />
                            <h3 className="font-semibold text-[#5F4632]">This Month</h3>
                        </div>
                        <p className="text-3xl font-bold text-[#5F4632]">{stats.thisMonthPages} pages</p>
                        <p className="text-sm text-gray-600">Pages read this month</p>
                    </div>
                </div>

                {/* Progress List */}
                <div className="bg-white rounded-xl border border-[#F1F0EF] p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-[#5F4632]">Reading Progress</h2>

                        <div className="flex items-center gap-2">
                            <Button
                                variant={selectedFilter === "all" ? "primary" : "secondary"}

                                onClick={() => setSelectedFilter("all")}
                            >
                                All
                            </Button>
                            <Button
                                variant={selectedFilter === "in-progress" ? "primary" : "secondary"}

                                onClick={() => setSelectedFilter("in-progress")}
                            >
                                In Progress
                            </Button>
                            <Button
                                variant={selectedFilter === "completed" ? "primary" : "secondary"}

                                onClick={() => setSelectedFilter("completed")}
                            >
                                Completed
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        {filteredProgress.map((item) => (
                            <div key={item.id} className="border border-[#F1F0EF] rounded-lg p-4">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-[#5F4632] mb-1">{item.title}</h3>
                                        <p className="text-sm text-gray-600 mb-2">{item.authors} • {item.year}</p>

                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            <span>Started: {new Date(item.startDate).toLocaleDateString()}</span>
                                            <span>Last read: {new Date(item.lastRead).toLocaleDateString()}</span>
                                            {item.targetDate && (
                                                <span>Target: {new Date(item.targetDate).toLocaleDateString()}</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {item.isCompleted ? (
                                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                                Completed
                                            </span>
                                        ) : (
                                            <Button
                                                variant="secondary"

                                                onClick={() => handleMarkComplete(item.id)}
                                            >
                                                Mark Complete
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm font-medium text-gray-700">Progress</span>
                                        <span className="text-sm text-gray-600">{item.progress}%</span>
                                    </div>
                                    <ProgressBar progress={item.progress} />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Button
                                            variant="secondary"

                                            onClick={() => handleUpdateProgress(item.id, Math.min(item.progress + 10, 100))}
                                        >
                                            +10%
                                        </Button>
                                        <Button
                                            variant="secondary"

                                            onClick={() => handleUpdateProgress(item.id, Math.min(item.progress + 25, 100))}
                                        >
                                            +25%
                                        </Button>
                                    </div>

                                    <Link href={`/dashboard/library/${item.id}`}>
                                        <Button variant="secondary" >
                                            View Details
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
} 