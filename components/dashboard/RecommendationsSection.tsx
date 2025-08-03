"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import PaperCard from "./PaperCard"
import { Loader2 } from "lucide-react"

interface Paper {
    id: string
    title: string
    authors: string
    abstract?: string
    rating?: number
    year?: number
    imageUrl?: string
    recommendationReason?: string
    trendingScore?: number
    createdAt?: string
}

interface RecommendationsSectionProps {
    userId: string
}

export default function RecommendationsSection({ userId }: RecommendationsSectionProps) {
    const [activeTab, setActiveTab] = useState("for-you")
    const [loading, setLoading] = useState(false)
    const [papers, setPapers] = useState<Paper[]>([])
    const [error, setError] = useState<string | null>(null)

    // Mock data for demonstration - replace with real API calls
    const mockPapers = {
        "for-you": [
            {
                id: "1",
                title: "Attention Is All You Need",
                authors: "Vaswani et al.",
                rating: 4.8,
                year: 2017,
                recommendationReason: "Because you read 'BERT: Pre-training of Deep Bidirectional Transformers'"
            },
            {
                id: "2",
                title: "GPT-4 Technical Report",
                authors: "OpenAI",
                rating: 4.9,
                year: 2023,
                recommendationReason: "Liked by people you follow"
            },
            {
                id: "3",
                title: "Scaling Laws for Neural Language Models",
                authors: "Kaplan et al.",
                rating: 4.7,
                year: 2020,
                recommendationReason: "Similar to papers in your library"
            },
            {
                id: "4",
                title: "Chain-of-Thought Prompting",
                authors: "Wei et al.",
                rating: 4.6,
                year: 2022,
                recommendationReason: "Based on your interest in NLP"
            }
        ],
        "trending": [
            {
                id: "5",
                title: "InstructGPT: Aligning Language Models",
                authors: "Ouyang et al.",
                rating: 4.5,
                year: 2022,
                trendingScore: 95
            },
            {
                id: "6",
                title: "BERT: Pre-training of Deep Bidirectional Transformers",
                authors: "Devlin et al.",
                rating: 4.8,
                year: 2018,
                trendingScore: 87
            },
            {
                id: "7",
                title: "RoBERTa: A Robustly Optimized BERT Pretraining Approach",
                authors: "Liu et al.",
                rating: 4.4,
                year: 2019,
                trendingScore: 82
            },
            {
                id: "8",
                title: "ALBERT: A Lite BERT for Self-supervised Learning",
                authors: "Lan et al.",
                rating: 4.3,
                year: 2019,
                trendingScore: 78
            }
        ],
        "global": [
            {
                id: "9",
                title: "Natural Language Processing for Human Computer Interaction",
                authors: "Carlos Enrique Montenegro Marin et al.",
                rating: 4.3,
                year: 2023,
                createdAt: "2024-01-15"
            },
            {
                id: "10",
                title: "Machine Learning in Computer Vision",
                authors: "Zhang et al.",
                rating: 4.4,
                year: 2023,
                createdAt: "2024-01-14"
            },
            {
                id: "11",
                title: "Deep Learning for Natural Language Processing",
                authors: "Goldberg et al.",
                rating: 4.5,
                year: 2023,
                createdAt: "2024-01-13"
            },
            {
                id: "12",
                title: "Transformer Architecture in Modern AI",
                authors: "Brown et al.",
                rating: 4.6,
                year: 2023,
                createdAt: "2024-01-12"
            }
        ]
    }

    const fetchRecommendations = async (tab: string) => {
        setLoading(true)
        setError(null)

        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 800))

            // Mock API response - replace with real API calls
            switch (tab) {
                case "for-you":
                    // Call: recommend_papers(userId, limit)
                    setPapers(mockPapers["for-you"])
                    break
                case "trending":
                    // Query papers and reviews tables
                    setPapers(mockPapers["trending"])
                    break
                case "global":
                    // Query papers table filtered by user interests
                    setPapers(mockPapers["global"])
                    break
                default:
                    setPapers([])
            }
        } catch (err) {
            setError("Failed to load recommendations")
            console.error("Error fetching recommendations:", err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchRecommendations(activeTab)
    }, [activeTab, userId])

    const handleTabChange = (value: string) => {
        setActiveTab(value)
    }

    const handleAddToLibrary = (paperId: string) => {
        console.log("Adding to library:", paperId)
        // TODO: Implement add to library functionality
    }

    const handleViewDetails = (paperId: string) => {
        console.log("Viewing details:", paperId)
        // TODO: Implement view details functionality
    }

    const handleShare = (paperId: string) => {
        console.log("Sharing paper:", paperId)
        // TODO: Implement share functionality
    }

    const getEmptyStateMessage = (tab: string) => {
        switch (tab) {
            case "for-you":
                return "No personalized recommendations yet. Start reading papers to get personalized suggestions!"
            case "trending":
                return "No trending papers right now, but check out the 'For You' tab to get started!"
            case "global":
                return "No new papers in your interests. Try exploring other topics or check back later!"
            default:
                return "No recommendations available."
        }
    }

    return (
        <div className="border border-[#F1F0EF] rounded-xl p-4 bg-white space-y-4">
            <h3 className="text-lg font-semibold text-[#5F4632]">
                Recommended Papers
            </h3>

            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="for-you">For You</TabsTrigger>
                    <TabsTrigger value="trending">Trending</TabsTrigger>
                    <TabsTrigger value="global">New in Your Tags</TabsTrigger>
                </TabsList>

                <TabsContent value="for-you" className="mt-6">
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-20 bg-gray-200 rounded-lg"></div>
                                </div>
                            ))}
                        </div>
                    ) : papers.length > 0 ? (
                        <div className="space-y-3">
                            {papers.map((paper) => (
                                <PaperCard
                                    key={paper.id}
                                    title={paper.title}
                                    authors={paper.authors}
                                    year={paper.year || 0}
                                    rating={paper.rating || 0}
                                    reason={paper.recommendationReason}
                                    showReason={true}
                                    onAddToLibrary={() => handleAddToLibrary(paper.id)}
                                    onViewDetails={() => handleViewDetails(paper.id)}
                                    onShare={() => handleShare(paper.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            {getEmptyStateMessage("for-you")}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="trending" className="mt-6">
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-20 bg-gray-200 rounded-lg"></div>
                                </div>
                            ))}
                        </div>
                    ) : papers.length > 0 ? (
                        <div className="space-y-3">
                            {papers.map((paper) => (
                                <PaperCard
                                    key={paper.id}
                                    title={paper.title}
                                    authors={paper.authors}
                                    year={paper.year || 0}
                                    rating={paper.rating || 0}
                                    dateAdded={paper.createdAt}
                                    showDate={true}
                                    onAddToLibrary={() => handleAddToLibrary(paper.id)}
                                    onViewDetails={() => handleViewDetails(paper.id)}
                                    onShare={() => handleShare(paper.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            {getEmptyStateMessage("trending")}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="global" className="mt-6">
                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-20 bg-gray-200 rounded-lg"></div>
                                </div>
                            ))}
                        </div>
                    ) : papers.length > 0 ? (
                        <div className="space-y-3">
                            {papers.map((paper) => (
                                <PaperCard
                                    key={paper.id}
                                    title={paper.title}
                                    authors={paper.authors}
                                    year={paper.year || 0}
                                    rating={paper.rating || 0}
                                    dateAdded={paper.createdAt}
                                    showDate={true}
                                    onAddToLibrary={() => handleAddToLibrary(paper.id)}
                                    onViewDetails={() => handleViewDetails(paper.id)}
                                    onShare={() => handleShare(paper.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            {getEmptyStateMessage("global")}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    )
} 