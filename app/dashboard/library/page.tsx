"use client"

import { useState } from "react"
import { Search, Grid3X3, List, Bookmark, Clock, Star, Plus } from "lucide-react"
import { NotebookBookmark } from '@solar-icons/react-perf/Linear'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import PaperCard from "@/components/dashboard/PaperCard"
import Button from "@/components/ui/button"
import AddPaperModal from "@/components/dashboard/AddPaperModal"

interface Paper {
    id: string
    title: string
    authors: string
    rating: number
    year: number
    dateAdded: string
    tags: string[]
    readingProgress?: number
    isRead?: boolean
}

export default function LibraryPage() {
    const [searchQuery, setSearchQuery] = useState("")
    const [viewMode, setViewMode] = useState<"grid" | "list">("list")
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [showAddModal, setShowAddModal] = useState(false)

    // Mock data - replace with real data
    const allPapers: Paper[] = [
        {
            id: "lib-1",
            title: "Attention Is All You Need",
            authors: "Vaswani et al.",
            rating: 4.8,
            year: 2017,
            dateAdded: "2024-01-15",
            tags: ["NLP", "Transformers", "Machine Learning"],
            readingProgress: 75,
            isRead: false
        },
        {
            id: "lib-2",
            title: "BERT: Pre-training of Deep Bidirectional Transformers",
            authors: "Devlin et al.",
            rating: 4.7,
            year: 2018,
            dateAdded: "2024-01-10",
            tags: ["NLP", "BERT", "Pre-training"],
            readingProgress: 100,
            isRead: true
        },
        {
            id: "lib-3",
            title: "GPT-4 Technical Report",
            authors: "OpenAI",
            rating: 4.9,
            year: 2023,
            dateAdded: "2024-01-08",
            tags: ["LLM", "GPT", "AI"],
            readingProgress: 0,
            isRead: false
        },
        {
            id: "lib-4",
            title: "Scaling Laws for Neural Language Models",
            authors: "Kaplan et al.",
            rating: 4.6,
            year: 2020,
            dateAdded: "2024-01-05",
            tags: ["Scaling", "Language Models", "Research"],
            readingProgress: 45,
            isRead: false
        }
    ]

    const allTags = Array.from(new Set(allPapers.flatMap(paper => paper.tags)))

    const filteredPapers = allPapers.filter(paper => {
        const matchesSearch = paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            paper.authors.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesTags = selectedTags.length === 0 ||
            selectedTags.some(tag => paper.tags.includes(tag))
        return matchesSearch && matchesTags
    })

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

    const handlePaperAdded = (paper: Paper) => {
        console.log("Paper added:", paper)
        // TODO: Refresh the papers list
    }

    const toggleTag = (tag: string) => {
        setSelectedTags(prev =>
            prev.includes(tag)
                ? prev.filter(t => t !== tag)
                : [...prev, tag]
        )
    }

    return (
        <div className="min-h-screen bg-[#FBFAF9]">
            {/* Header */}
            <div className="bg-white border-b border-[#F1F0EF] px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold text-[#5F4632]">My Library</h1>
                        <p className="text-sm text-gray-600 mt-1">
                            {filteredPapers.length} papers in your library
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            variant="secondary"
                            className="text-sm flex items-center gap-2"
                            onClick={() => setShowAddModal(true)}
                        >
                            <Plus size={16} />
                            Add Papers
                        </Button>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white border-b border-[#F1F0EF] px-6 py-4">
                <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#5F4632]" size={16} />
                        <input
                            type="text"
                            placeholder="Search your library..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-[#E4D4C7] rounded-lg bg-[#F7F2EF] placeholder:text-[#5F4632] focus:bg-white focus:border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-800/20 transition-all text-sm text-[#5F4632]"
                        />
                    </div>

                    <div className="flex items-center gap-2 text-[#5F4632]">
                        <button
                            title="List View"
                            aria-label="List View"

                            onClick={() => setViewMode("list")}
                            className="flex items-center gap-1 hover:bg-[#F1F0EF] rounded-md p-1 m-2"
                        >
                            <List size={20} />
                        </button>
                        <button
                            title="Grid View"
                            aria-label="Grid View"

                            onClick={() => setViewMode("grid")}
                            className="flex items-center gap-1 hover:bg-[#F1F0EF] rounded-md p-1 m-2"
                        >
                            <Grid3X3 size={20} />
                        </button>
                    </div>
                </div>

                {/* Tags Filter */}
                {allTags.length > 0 && (
                    <div className="mt-4">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-gray-700">Filter by tags:</span>
                            {allTags.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => toggleTag(tag)}
                                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${selectedTags.includes(tag)
                                        ? 'bg-[#5F4632] text-white'
                                        : 'bg-[#F1F0EF] text-[#5F4632] hover:bg-[#E4D4C7]'
                                        }`}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Main Content */}
            <div className="px-6 py-6 max-w-4xl mx-auto bg-white rounded-xl border border-[#F1F0EF] mt-4   ">
                <Tabs defaultValue="all" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="all" className="flex items-center gap-2">
                            <NotebookBookmark size={16} />
                            All Papers
                        </TabsTrigger>
                        <TabsTrigger value="reading" className="flex items-center gap-2">
                            <Clock size={16} />
                            Currently Reading
                        </TabsTrigger>
                        <TabsTrigger value="completed" className="flex items-center gap-2">
                            <Bookmark size={16} />
                            Completed
                        </TabsTrigger>
                        <TabsTrigger value="favorites" className="flex items-center gap-2">
                            <Star size={16} />
                            Favorites
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="mt-6">
                        <div className={`space-y-4 ${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : ""}`}>
                            {filteredPapers.map((paper) => (
                                <PaperCard
                                    key={paper.id}
                                    title={paper.title}
                                    authors={paper.authors}
                                    year={paper.year}
                                    rating={paper.rating}
                                    dateAdded={paper.dateAdded}
                                    showDate={true}
                                    onAddToLibrary={() => handleAddToLibrary(paper.id)}
                                    onViewDetails={() => handleViewDetails(paper.id)}
                                    onShare={() => handleShare(paper.id)}
                                    gridView={viewMode === "grid"}
                                />
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="reading" className="mt-6">
                        <div className={`space-y-4 ${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : ""}`}>
                            {filteredPapers
                                .filter(paper => paper.readingProgress && paper.readingProgress > 0 && paper.readingProgress < 100)
                                .map((paper) => (
                                    <PaperCard
                                        key={paper.id}
                                        title={paper.title}
                                        authors={paper.authors}
                                        year={paper.year}
                                        rating={paper.rating}
                                        dateAdded={paper.dateAdded}
                                        showDate={true}
                                        onAddToLibrary={() => handleAddToLibrary(paper.id)}
                                        onViewDetails={() => handleViewDetails(paper.id)}
                                        onShare={() => handleShare(paper.id)}
                                        gridView={viewMode === "grid"}
                                    />
                                ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="completed" className="mt-6">
                        <div className={`space-y-4 ${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : ""}`}>
                            {filteredPapers
                                .filter(paper => paper.isRead)
                                .map((paper) => (
                                    <PaperCard
                                        key={paper.id}
                                        title={paper.title}
                                        authors={paper.authors}
                                        year={paper.year}
                                        rating={paper.rating}
                                        dateAdded={paper.dateAdded}
                                        showDate={true}
                                        onAddToLibrary={() => handleAddToLibrary(paper.id)}
                                        onViewDetails={() => handleViewDetails(paper.id)}
                                        onShare={() => handleShare(paper.id)}
                                        gridView={viewMode === "grid"}
                                    />
                                ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="favorites" className="mt-6">
                        <div className={`space-y-4 ${viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : ""}`}>
                            {filteredPapers
                                .filter(paper => paper.rating >= 4.5)
                                .map((paper) => (
                                    <PaperCard
                                        key={paper.id}
                                        title={paper.title}
                                        authors={paper.authors}
                                        year={paper.year}
                                        rating={paper.rating}
                                        dateAdded={paper.dateAdded}
                                        showDate={true}
                                        onAddToLibrary={() => handleAddToLibrary(paper.id)}
                                        onViewDetails={() => handleViewDetails(paper.id)}
                                        onShare={() => handleShare(paper.id)}
                                        gridView={viewMode === "grid"}
                                    />
                                ))}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* Add Paper Modal */}
            <AddPaperModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onPaperAdded={handlePaperAdded}
                userId="user-123" // TODO: Get actual user ID
            />
        </div>
    )
} 