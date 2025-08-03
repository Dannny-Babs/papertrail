import TopBar from "@/components/dashboard/TopBar"
import ReadingProgress from "@/components/dashboard/ReadingProgress"
import SocialFeedItem from "@/components/dashboard/SocialFeedItem"
import DiscoverySection from "@/components/dashboard/DiscoverySection"
import ContinueReading from "@/components/dashboard/ContinueReading"
import RecommendationsSection from "@/components/dashboard/RecommendationsSection"

export default function Dashboard() {
    // Mock data - replace with real data later
    const readingProgress = {
        papersRead: 3,
        nextPaper: "Attention Is All You Need"
    }

    const continueReadingData = [
        {
            id: "continue-1",
            title: "Artificial intelligence assisted improved human-computer interactions for computer systems",
            author: "Mohammed S. Alkatheiri",
            progress: 45
        },
        {
            id: "continue-2",
            title: "Natural Language Processing for Human Computer Interaction",
            author: "Carlos Enrique Montenegro Marin et al.",
            progress: 20
        },
    ]

    const socialFeed = [
        {
            id: 1,
            user: {
                name: "Sarah Chen",
                avatar: "/avatar/avatar01.png",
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
                avatar: "/avatar/avatar02.png",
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
            id: "top-1",
            title: "GPT-4 Technical Report",
            authors: "OpenAI",
            rating: 4.9,
            year: 2023
        },
        {
            id: "top-2",
            title: "Scaling Laws for Neural Language Models",
            authors: "Kaplan et al.",
            rating: 4.7,
            year: 2020
        }
    ]

    const trendingPapers = [
        {
            id: "trend-1",
            title: "Chain-of-Thought Prompting",
            authors: "Wei et al.",
            rating: 4.6,
            year: 2022
        },
        {
            id: "trend-2",
            title: "InstructGPT: Aligning Language Models",
            authors: "Ouyang et al.",
            rating: 4.5,
            year: 2022
        }
    ]

    const popularCollections = [
        {
            id: "col-1",
            title: "Machine Learning Classics",
            author: "@mlresearcher",
            paperCount: 24
        },
        {
            id: "col-2",
            title: "NLP Breakthroughs",
            author: "@nlpexpert",
            paperCount: 18
        }
    ]

    return (
        <div className="min-h-screen bg-[#FBFAF9]">
            <TopBar />

            {/* Main Content */}
            <div className="w-full flex flex-col md:flex-row  md:gap-4  md:px-6 md:py-8 px-3 py-4 ">
                <div className="flex flex-col  md:w-2/5 g">
                    <ReadingProgress
                        papersRead={readingProgress.papersRead}
                        totalPapersRead={10}
                    />
                    <div className="border border-[#F1F0EF] rounded-xl p-4 bg-white mb-4">
                        <h3 className="text-lg font-semibold text-[#5F4632]">
                            Continue Reading
                        </h3>
                        {continueReadingData.map((item) => (
                            <ContinueReading
                                key={item.id}
                                title={item.title}
                                author={item.author}
                                progress={item.progress}
                            />
                        ))}
                    </div>
                    <RecommendationsSection userId="user-123" />
                </div>

                <div className="md:w-3/5">
                    {/* Social Feed */}
                    <div className="space-y-3 bg-white rounded-xl border border-[#F1F0EF] overflow-hidden">
                        <h2 className="text-lg font-semibold text-[#5F4632] px-6 pt-4">Social Feed</h2>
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
                    <div className="mt-12 space-y-6">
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
        </div>
    )
}   