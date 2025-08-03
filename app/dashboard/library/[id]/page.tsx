"use client"

import { useState } from "react"
import { ArrowLeft, Bookmark, Share2, Download, Edit, Star, Calendar, User, Tag, FileText, Eye } from "lucide-react"
import Button from "@/components/ui/button"
import { ProgressBar } from "@/components/progress-bar"
import Link from "next/link"

interface Paper {
    id: string
    title: string
    authors: string
    abstract: string
    rating: number
    year: number
    dateAdded: string
    tags: string[]
    readingProgress: number
    isRead: boolean
    doi?: string
    url?: string
    journal?: string
    citations?: number
    pages?: number
}

export default function PaperDetailsPage({ params }: { params: { id: string } }) {
    const [readingProgress, setReadingProgress] = useState(45)
    const [isBookmarked, setIsBookmarked] = useState(false)

    // Mock data - replace with real API call
    const paper: Paper = {
        id: params.id,
        title: "Attention Is All You Need",
        authors: "Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, Illia Polosukhin",
        abstract: "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely. Experiments on two machine translation tasks show that these models are superior in quality while being more parallelizable and requiring significantly less time to train. Our model achieves 28.4 BLEU on the WMT 2014 English-to-German translation task, improving over the existing best results, including ensembles, by over 2 BLEU. On the WMT 2014 English-to-French translation task, our model establishes a new single-model state-of-the-art BLEU score of 41.8 after training for 3.5 days on eight GPUs, a small fraction of the training costs of the best models from the literature. We show that the Transformer generalizes well to other tasks by applying it successfully to English constituency parsing with large amounts of training data.",
        rating: 4.8,
        year: 2017,
        dateAdded: "2024-01-15",
        tags: ["NLP", "Transformers", "Machine Learning", "Attention"],
        readingProgress: 45,
        isRead: false,
        doi: "10.48550/arXiv.1706.03762",
        url: "https://arxiv.org/abs/1706.03762",
        journal: "Advances in Neural Information Processing Systems",
        citations: 45000,
        pages: 15
    }

    const renderStars = (rating: number) => {
        const stars = []
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Star
                    key={i}
                    className={`${i <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                    size={16}
                />
            )
        }
        return stars
    }

    const handleUpdateProgress = (newProgress: number) => {
        setReadingProgress(newProgress)
        // TODO: Update progress in database
    }

    const handleBookmark = () => {
        setIsBookmarked(!isBookmarked)
        // TODO: Update bookmark status in database
    }

    const handleShare = () => {
        // TODO: Implement share functionality
        console.log("Sharing paper:", paper.id)
    }

    const handleDownload = () => {
        // TODO: Implement download functionality
        console.log("Downloading paper:", paper.id)
    }

    return (
        <div className="min-h-screen bg-[#FBFAF9]">
            {/* Header */}
            <div className="bg-white border-b border-[#F1F0EF] px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard/library">
                            <Button variant="secondary" className="flex items-center gap-2">
                                <ArrowLeft size={16} />
                                Back to Library
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-xl font-semibold text-[#5F4632]">Paper Details</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant={isBookmarked ? "primary" : "secondary"}
                            onClick={handleBookmark}
                            className="flex items-center gap-2"
                        >
                            <Bookmark size={16} />
                            {isBookmarked ? "Bookmarked" : "Bookmark"}
                        </Button>
                        <Button variant="secondary" onClick={handleShare} className="flex items-center gap-2">
                            <Share2 size={16} />
                            Share
                        </Button>
                        <Button variant="secondary" onClick={handleDownload} className="flex items-center gap-2">
                            <Download size={16} />
                            Download
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-6 py-6">
                <div className="bg-white rounded-xl border border-[#F1F0EF] p-6 mb-6">
                    {/* Paper Header */}
                    <div className="mb-6">
                        <h1 className="text-2xl font-semibold text-[#5F4632] mb-3 font-serif tracking-tight">
                            {paper.title}
                        </h1>

                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                            <div className="flex items-center gap-1">
                                <User size={14} />
                                <span>{paper.authors}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Calendar size={14} />
                                <span>{paper.year}</span>
                            </div>
                            {paper.journal && (
                                <div className="flex items-center gap-1">
                                    <FileText size={14} />
                                    <span>{paper.journal}</span>
                                </div>
                            )}
                        </div>

                        {/* Rating and Progress */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                {renderStars(paper.rating)}
                                <span className="text-sm font-medium text-gray-900">({paper.rating})</span>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="text-sm text-gray-600">
                                    <span className="font-medium">{readingProgress}%</span> read
                                </div>
                                <Button
                                    variant="secondary"
                                    className="flex items-center gap-1"
                                >
                                    <Edit size={14} />
                                    Update Progress
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Reading Progress */}
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">Reading Progress</span>
                            <span className="text-sm text-gray-600">{readingProgress}%</span>
                        </div>
                        <ProgressBar progress={readingProgress} />
                    </div>

                    {/* Tags */}
                    <div className="mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Tag size={16} className="text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">Tags</span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                            {paper.tags.map(tag => (
                                <span
                                    key={tag}
                                    className="px-3 py-1 rounded-full text-xs font-medium bg-[#F1F0EF] text-[#5F4632]"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Abstract */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-[#5F4632] mb-3">Abstract</h3>
                        <p className="text-gray-700 leading-relaxed">
                            {paper.abstract}
                        </p>
                    </div>

                    {/* Paper Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-lg font-semibold text-[#5F4632] mb-3">Paper Information</h3>
                            <div className="space-y-2 text-sm">
                                {paper.doi && (
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-600">DOI:</span>
                                        <a href={`https://doi.org/${paper.doi}`} className="text-blue-600 hover:underline">
                                            {paper.doi}
                                        </a>
                                    </div>
                                )}
                                {paper.url && (
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-600">URL:</span>
                                        <a href={paper.url} className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                                            View Paper
                                        </a>
                                    </div>
                                )}
                                {paper.citations && (
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-600">Citations:</span>
                                        <span>{paper.citations.toLocaleString()}</span>
                                    </div>
                                )}
                                {paper.pages && (
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-600">Pages:</span>
                                        <span>{paper.pages}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-gray-600">Added:</span>
                                    <span>{new Date(paper.dateAdded).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold text-[#5F4632] mb-3">Quick Actions</h3>
                            <div className="space-y-3">
                                <Button className="w-full flex items-center justify-center gap-2">
                                    <Eye size={16} />
                                    Start Reading
                                </Button>
                                <Button variant="secondary" className="w-full flex items-center justify-center gap-2">
                                    <Download size={16} />
                                    Download PDF
                                </Button>
                                <Button variant="secondary" className="w-full flex items-center justify-center gap-2">
                                    <Share2 size={16} />
                                    Share Paper
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
} 