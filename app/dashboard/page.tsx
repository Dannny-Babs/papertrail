"use client"

import TopBar from "@/components/dashboard/TopBar"
import ReadingProgress from "@/components/dashboard/ReadingProgress"
import SocialFeedItem from "@/components/dashboard/SocialFeedItem"
import DiscoverySection from "@/components/dashboard/DiscoverySection"

export default function Dashboard() {
    // Mock data - replace with real data later
    const readingProgress = {
        papersRead: 3,
        nextPaper: "Attention Is All You Need"
    }

    const socialFeed = [
        {
            id: 1,
            user: {
                name: "Sarah Chen",
                avatar: "/api/placeholder/32/32",
                handle: "@sarahchen"
            },
            action: "added to library",
            paper: {
                title: "Attention Is All You Need",
                authors: "Vaswani et al.",
                rating: 4.5,
                year: 2017
            },
            timestamp: "2 hours ago"
        },
        {
            id: 2,
            user: {
                name: "Alex Rodriguez",
                avatar: "/api/placeholder/32/32",
                handle: "@alexrod"
            },
            action: "rated",
            paper: {
                title: "BERT: Pre-training of Deep Bidirectional Transformers",
                authors: "Devlin et al.",
                rating: 4.8,
                year: 2018
            },
            timestamp: "4 hours ago"
        }
    ]

    const topRatedPapers = [
        {
            title: "GPT-4 Technical Report",
            authors: "OpenAI",
            rating: 4.9,
            year: 2023
        },
        {
            title: "Scaling Laws for Neural Language Models",
            authors: "Kaplan et al.",
            rating: 4.7,
            year: 2020
        }
    ]

    const trendingPapers = [
        {
            title: "Chain-of-Thought Prompting",
            authors: "Wei et al.",
            rating: 4.6,
            year: 2022
        },
        {
            title: "InstructGPT: Aligning Language Models",
            authors: "Ouyang et al.",
            rating: 4.5,
            year: 2022
        }
    ]

    const popularCollections = [
        {
            title: "Machine Learning Classics",
            author: "@mlresearcher",
            paperCount: 24
        },
        {
            title: "NLP Breakthroughs",
            author: "@nlpexpert",
            paperCount: 18
        }
    ]

    return (
        <div className="min-h-screen bg-gray-50">
            <TopBar />

            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-6 py-8">
                <ReadingProgress
                    papersRead={readingProgress.papersRead}
                    nextPaper={readingProgress.nextPaper}
                />

                {/* Social Feed */}
                <div className="space-y-6">
                    {socialFeed.map((item) => (
                        <SocialFeedItem
                            key={item.id}
                            user={item.user}
                            action={item.action}
                            paper={item.paper}
                            timestamp={item.timestamp}
                        />
                    ))}
                </div>

                {/* Discovery Sections */}
                <div className="mt-12 space-y-8">
                    <DiscoverySection
                        type="top-rated"
                        title="Top-Rated This Week"
                        papers={topRatedPapers}
                    />

                    <DiscoverySection
                        type="trending"
                        title="Trending in Your Interests"
                        papers={trendingPapers}
                    />

                    <DiscoverySection
                        type="collections"
                        title="Popular Collections"
                        collections={popularCollections}
                    />
                </div>
            </div>
        </div>
    )
}   