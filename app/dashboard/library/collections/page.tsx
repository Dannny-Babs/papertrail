"use client"

import { useState } from "react"
import { Plus, Folder, Edit, Trash2, BookOpen, Calendar, Star } from "lucide-react"
import Button from "@/components/ui/button"
import PaperCard from "@/components/dashboard/PaperCard"
import Link from "next/link"

interface Collection {
    id: string
    name: string
    description: string
    paperCount: number
    createdAt: string
    isPublic: boolean
    papers: Paper[]
}

interface Paper {
    id: string
    title: string
    authors: string
    rating: number
    year: number
    dateAdded: string
}

export default function CollectionsPage() {
    const [selectedCollection, setSelectedCollection] = useState<string | null>(null)
    const [showCreateForm, setShowCreateForm] = useState(false)

    // Mock data - replace with real data
    const collections: Collection[] = [
        {
            id: "col-1",
            name: "Machine Learning Classics",
            description: "Foundational papers in machine learning and deep learning",
            paperCount: 12,
            createdAt: "2024-01-10",
            isPublic: true,
            papers: [
                {
                    id: "paper-1",
                    title: "Attention Is All You Need",
                    authors: "Vaswani et al.",
                    rating: 4.8,
                    year: 2017,
                    dateAdded: "2024-01-15"
                },
                {
                    id: "paper-2",
                    title: "BERT: Pre-training of Deep Bidirectional Transformers",
                    authors: "Devlin et al.",
                    rating: 4.7,
                    year: 2018,
                    dateAdded: "2024-01-10"
                }
            ]
        },
        {
            id: "col-2",
            name: "NLP Research",
            description: "Recent advances in natural language processing",
            paperCount: 8,
            createdAt: "2024-01-05",
            isPublic: false,
            papers: [
                {
                    id: "paper-3",
                    title: "GPT-4 Technical Report",
                    authors: "OpenAI",
                    rating: 4.9,
                    year: 2023,
                    dateAdded: "2024-01-08"
                }
            ]
        },
        {
            id: "col-3",
            name: "Computer Vision",
            description: "Papers on computer vision and image processing",
            paperCount: 6,
            createdAt: "2024-01-01",
            isPublic: true,
            papers: []
        }
    ]

    const handleCreateCollection = () => {
        setShowCreateForm(true)
        // TODO: Implement collection creation
    }

    const handleEditCollection = (collectionId: string) => {
        console.log("Editing collection:", collectionId)
        // TODO: Implement collection editing
    }

    const handleDeleteCollection = (collectionId: string) => {
        console.log("Deleting collection:", collectionId)
        // TODO: Implement collection deletion
    }

    const selectedCollectionData = collections.find(col => col.id === selectedCollection)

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
                            <h1 className="text-2xl font-semibold text-[#5F4632]">Collections</h1>
                            <p className="text-sm text-gray-600 mt-1">
                                Organize your papers into collections
                            </p>
                        </div>
                    </div>

                    <Button onClick={handleCreateCollection} className="flex items-center gap-2">
                        <Plus size={16} />
                        New Collection
                    </Button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex h-[calc(100vh-120px)]">
                {/* Collections Sidebar */}
                <div className="w-80 bg-white border-r border-[#F1F0EF] p-6 overflow-y-auto">
                    <h2 className="text-lg font-semibold text-[#5F4632] mb-4">Your Collections</h2>

                    <div className="space-y-3">
                        {collections.map((collection) => (
                            <div
                                key={collection.id}
                                className={`p-4 rounded-lg border cursor-pointer transition-all ${selectedCollection === collection.id
                                    ? 'border-[#5F4632] bg-[#F7F2EF]'
                                    : 'border-[#F1F0EF] hover:border-[#E4D4C7]'
                                    }`}
                                onClick={() => setSelectedCollection(collection.id)}
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <Folder size={16} className="text-[#5F4632]" />
                                        <h3 className="font-medium text-[#5F4632]">{collection.name}</h3>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleEditCollection(collection.id)
                                            }}
                                            className="p-1 hover:bg-gray-100 rounded"
                                            title="Edit collection"
                                        >
                                            <Edit size={12} className="text-gray-600" />
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleDeleteCollection(collection.id)
                                            }}
                                            className="p-1 hover:bg-red-100 rounded"
                                            title="Delete collection"
                                        >
                                            <Trash2 size={12} className="text-red-600" />
                                        </button>
                                    </div>
                                </div>

                                <p className="text-sm text-gray-600 mb-3">{collection.description}</p>

                                <div className="flex items-center justify-between text-xs text-gray-500">
                                    <span>{collection.paperCount} papers</span>
                                    <span>{collection.isPublic ? 'Public' : 'Private'}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Collection Content */}
                <div className="flex-1 p-6 overflow-y-auto">
                    {selectedCollectionData ? (
                        <div>
                            <div className="mb-6">
                                <h2 className="text-2xl font-semibold text-[#5F4632] mb-2">
                                    {selectedCollectionData.name}
                                </h2>
                                <p className="text-gray-600 mb-4">{selectedCollectionData.description}</p>

                                <div className="flex items-center gap-6 text-sm text-gray-600">
                                    <div className="flex items-center gap-1">
                                        <BookOpen size={14} />
                                        <span>{selectedCollectionData.paperCount} papers</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Calendar size={14} />
                                        <span>Created {new Date(selectedCollectionData.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Star size={14} />
                                        <span>{selectedCollectionData.isPublic ? 'Public' : 'Private'}</span>
                                    </div>
                                </div>
                            </div>

                            {selectedCollectionData.papers.length > 0 ? (
                                <div className="space-y-4">
                                    {selectedCollectionData.papers.map((paper) => (
                                        <PaperCard
                                            key={paper.id}
                                            title={paper.title}
                                            authors={paper.authors}
                                            year={paper.year}
                                            rating={paper.rating}
                                            dateAdded={paper.dateAdded}
                                            showDate={true}
                                            onAddToLibrary={() => console.log("Add to library:", paper.id)}
                                            onViewDetails={() => console.log("View details:", paper.id)}
                                            onShare={() => console.log("Share:", paper.id)}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <Folder size={48} className="text-gray-300 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">No papers yet</h3>
                                    <p className="text-gray-600 mb-4">
                                        This collection is empty. Add some papers to get started.
                                    </p>
                                    <Button variant="secondary">
                                        Add Papers
                                    </Button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Folder size={48} className="text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Collection</h3>
                            <p className="text-gray-600">
                                Choose a collection from the sidebar to view its papers.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
} 