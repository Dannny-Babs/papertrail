"use client"

import { useState } from "react"
import { Search, Plus, BookOpen, Download, ExternalLink } from "lucide-react"
import Button from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

interface SearchResult {
    id: string
    doi: string
    title: string
    authors: string[]
    year?: number
    journal?: string
    citations: number
    oa_status: boolean
    pdf_url?: string
    concepts: string[]
    abstract?: string
}

interface AddPaperModalProps {
    isOpen: boolean
    onClose: () => void
    onPaperAdded: (paper: SearchResult) => void
    userId: string
}

export default function AddPaperModal({ isOpen, onClose, onPaperAdded, userId }: AddPaperModalProps) {
    const [searchQuery, setSearchQuery] = useState("")
    const [searchResults, setSearchResults] = useState<SearchResult[]>([])
    const [isSearching, setIsSearching] = useState(false)
    const [isAdding, setIsAdding] = useState(false)

    const [searchType, setSearchType] = useState<"title" | "doi">("title")
    const [searchFilters, setSearchFilters] = useState({
        year_from: undefined as number | undefined,
        year_to: undefined as number | undefined,
        oa_only: false,
        min_citations: undefined as number | undefined
    })

    const handleSearch = async () => {
        if (!searchQuery.trim()) return

        setIsSearching(true)
        try {
            const params = new URLSearchParams({
                q: searchQuery,
                per_page: '10',
                type: 'hybrid'
            })

            // Add filters
            if (searchFilters.year_from) {
                params.append('year_from', searchFilters.year_from.toString())
            }
            if (searchFilters.year_to) {
                params.append('year_to', searchFilters.year_to.toString())
            }
            if (searchFilters.oa_only) {
                params.append('oa_only', 'true')
            }
            if (searchFilters.min_citations) {
                params.append('min_citations', searchFilters.min_citations.toString())
            }

            const response = await fetch(`/api/papers/search?${params.toString()}`)
            const data = await response.json()

            if (data.results) {
                setSearchResults(data.results)
            }
        } catch (error) {
            console.error('Search error:', error)
        } finally {
            setIsSearching(false)
        }
    }

    const handleAddPaper = async (paper: SearchResult) => {
        setIsAdding(true)
        try {
            const response = await fetch('/api/papers/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    doiOrTitle: paper.doi || paper.title,
                    userId
                })
            })

            const data = await response.json()

            if (data.success) {
                onPaperAdded(data.paper)
                onClose()
                setSearchQuery("")
                setSearchResults([])
            }
        } catch (error) {
            console.error('Add paper error:', error)
        } finally {
            setIsAdding(false)
        }
    }

    const handleDirectAdd = async () => {
        if (!searchQuery.trim()) return

        setIsAdding(true)
        try {
            const response = await fetch('/api/papers/add', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    doiOrTitle: searchQuery,
                    userId
                })
            })

            const data = await response.json()

            if (data.success) {
                onPaperAdded(data.paper)
                onClose()
                setSearchQuery("")
                setSearchResults([])
            }
        } catch (error) {
            console.error('Direct add error:', error)
        } finally {
            setIsAdding(false)
        }
    }

    const handleClose = () => {
        setSearchQuery("")
        setSearchResults([])
        setSearchFilters({
            year_from: undefined,
            year_to: undefined,
            oa_only: false,
            min_citations: undefined
        })
        onClose()
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold text-[#5F4632]">
                        Add Papers to Your Library
                    </DialogTitle>
                    <DialogDescription className="text-gray-600">
                        Search for papers by title or DOI, or add them directly to your library.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Search Type Toggle */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => setSearchType("title")}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${searchType === "title"
                                    ? "bg-[#5F4632] text-white"
                                    : "bg-[#F7F2EF] text-[#5F4632] hover:bg-[#E4D4C7]"
                                }`}
                        >
                            Search by Title
                        </button>
                        <button
                            onClick={() => setSearchType("doi")}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${searchType === "doi"
                                    ? "bg-[#5F4632] text-white"
                                    : "bg-[#F7F2EF] text-[#5F4632] hover:bg-[#E4D4C7]"
                                }`}
                        >
                            Search by DOI
                        </button>
                    </div>

                    {/* Search Input */}
                    <div className="flex items-center gap-3">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#5F4632]" size={16} />
                            <input
                                type="text"
                                placeholder={searchType === "title" ? "Search papers by title..." : "Enter DOI (e.g., 10.1038/nature12373)"}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                className="w-full pl-10 pr-4 py-2 border border-[#E4D4C7] rounded-lg bg-[#F7F2EF] placeholder:text-[#5F4632] focus:bg-white focus:border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-800/20 transition-all text-sm text-[#5F4632]"
                            />
                        </div>
                        <Button
                            onClick={handleSearch}
                            disabled={isSearching || !searchQuery.trim()}
                            className="flex items-center gap-2"
                        >
                            {isSearching ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <Search size={16} />
                            )}
                            Search
                        </Button>
                    </div>

                    {/* Advanced Filters */}
                    <div className="p-4 bg-[#F7F2EF] rounded-lg border border-[#E4D4C7]">
                        <h3 className="font-medium text-[#5F4632] mb-3">Advanced Filters</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Year From</label>
                                <input
                                    type="number"
                                    placeholder="2020"
                                    value={searchFilters.year_from || ''}
                                    onChange={(e) => setSearchFilters(prev => ({ ...prev, year_from: e.target.value ? parseInt(e.target.value) : undefined }))}
                                    className="w-full px-3 py-1 text-sm border border-[#E4D4C7] rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-amber-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Year To</label>
                                <input
                                    type="number"
                                    placeholder="2024"
                                    value={searchFilters.year_to || ''}
                                    onChange={(e) => setSearchFilters(prev => ({ ...prev, year_to: e.target.value ? parseInt(e.target.value) : undefined }))}
                                    className="w-full px-3 py-1 text-sm border border-[#E4D4C7] rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-amber-800"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">Min Citations</label>
                                <input
                                    type="number"
                                    placeholder="10"
                                    value={searchFilters.min_citations || ''}
                                    onChange={(e) => setSearchFilters(prev => ({ ...prev, min_citations: e.target.value ? parseInt(e.target.value) : undefined }))}
                                    className="w-full px-3 py-1 text-sm border border-[#E4D4C7] rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-amber-800"
                                />
                            </div>
                            <div className="flex items-center">
                                <label className="flex items-center text-xs font-medium text-gray-700">
                                    <input
                                        type="checkbox"
                                        checked={searchFilters.oa_only}
                                        onChange={(e) => setSearchFilters(prev => ({ ...prev, oa_only: e.target.checked }))}
                                        className="mr-2 rounded border-[#E4D4C7] text-amber-800 focus:ring-amber-800"
                                    />
                                    Open Access Only
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Quick Add */}
                    {searchQuery.trim() && (
                        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-medium text-[#5F4632] mb-1">Quick Add</h3>
                                    <p className="text-sm text-gray-600">
                                        Add &ldquo;{searchQuery}&rdquo; directly to your library
                                    </p>
                                </div>
                                <Button
                                    onClick={handleDirectAdd}
                                    disabled={isAdding}
                                    className="flex items-center gap-2 text-sm"
                                >
                                    {isAdding ? (
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <Plus size={16} />
                                    )}
                                    Add Directly
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Search Results */}
                    {searchResults.length > 0 && (
                        <div>
                            <h3 className="font-medium text-[#5F4632] mb-3">
                                Search Results ({searchResults.length})
                            </h3>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {searchResults.map((paper) => (
                                    <div
                                        key={paper.id}
                                        className="p-4 border border-[#E4D4C7] rounded-lg bg-white hover:bg-[#F7F2EF] transition-colors"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h4 className="font-medium text-[#5F4632] mb-1 line-clamp-2">
                                                    {paper.title}
                                                </h4>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    {paper.authors?.join(", ")}
                                                </p>
                                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                                    {paper.year && <span>{paper.year}</span>}
                                                    {paper.journal && <span>{paper.journal}</span>}
                                                    <span>{paper.citations} citations</span>
                                                    {paper.oa_status && (
                                                        <span className="text-green-600 font-medium">Open Access</span>
                                                    )}
                                                </div>
                                                {paper.abstract && (
                                                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                                                        {paper.abstract}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 ml-4">
                                                {paper.pdf_url && (
                                                    <button
                                                        onClick={() => window.open(paper.pdf_url, '_blank')}
                                                        className="p-2 text-gray-500 hover:text-[#5F4632] transition-colors"
                                                        title="Download PDF"
                                                    >
                                                        <Download size={16} />
                                                    </button>
                                                )}
                                                {paper.doi && (
                                                    <button
                                                        onClick={() => window.open(`https://doi.org/${paper.doi}`, '_blank')}
                                                        className="p-2 text-gray-500 hover:text-[#5F4632] transition-colors"
                                                        title="View on DOI"
                                                    >
                                                        <ExternalLink size={16} />
                                                    </button>
                                                )}
                                                <Button
                                                    onClick={() => handleAddPaper(paper)}
                                                    disabled={isAdding}
                                                    className="flex items-center gap-2 text-sm"
                                                >
                                                    {isAdding ? (
                                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                    ) : (
                                                        <Plus size={16} />
                                                    )}
                                                    Add
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* No Results */}
                    {searchResults.length === 0 && !isSearching && searchQuery.trim() && (
                        <div className="text-center py-8 text-gray-500">
                            <BookOpen size={48} className="mx-auto mb-4 text-gray-300" />
                            <p>No papers found for &ldquo;{searchQuery}&rdquo;</p>
                            <p className="text-sm mt-1">Try adjusting your search terms or filters</p>
                        </div>
                    )}

                    {/* Loading State */}
                    {isSearching && (
                        <div className="text-center py-8">
                            <div className="w-8 h-8 border-2 border-[#5F4632] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                            <p className="text-gray-600">Searching for papers...</p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
} 