import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface PaperData {
  doi?: string;
  title: string;
  authors: string[];
  abstract?: string;
  year?: number;
  journal?: string;
  citations?: number;
  oa_status?: boolean;
  pdf_url?: string;
  concepts?: string[];
  references?: string[];
  embedding?: number[];
  source: "openalex" | "arxiv" | "manual";
}

interface OpenAlexWork {
  id: string;
  doi: string;
  title: string;
  publication_year: number;
  authorships: Array<{
    author: {
      display_name: string;
    };
  }>;
  abstract_inverted_index?: Record<string, number[]>;
  concepts: Array<{
    display_name: string;
    level: number;
  }>;
  cited_by_count: number;
  open_access: {
    is_oa: boolean;
    oa_url?: string;
  };
}

interface UnpaywallResponse {
  is_oa: boolean;
  best_oa_location?: {
    url_for_pdf?: string;
  };
}

interface SemanticScholarPaper {
  paperId: string;
  title: string;
  year?: number;
  citationCount: number;
  references?: Array<{
    paperId: string;
    title: string;
  }>;
  embedding?: number[];
}

// Helper function to resolve DOI from title using OpenAlex
async function resolveDoiFromTitle(title: string): Promise<string | null> {
  try {
    const response = await fetch(
      `https://api.openalex.org/works?search=${encodeURIComponent(title)}&per_page=1&mailto=papertrail@example.com`
    );
    const data = await response.json();

    if (data.results && data.results.length > 0) {
      return data.results[0].doi;
    }
    return null;
  } catch (error) {
    console.error("Error resolving DOI from title:", error);
    return null;
  }
}

// Helper function to get abstract from inverted index
function getAbstractFromInvertedIndex(
  invertedIndex: Record<string, number[]>
): string {
  if (!invertedIndex) return "";

  const words: string[] = [];
  const positions: Array<{ word: string; pos: number }> = [];

  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const pos of positions) {
      positions.push({ word, pos });
    }
  }

  positions.sort((a, b) => a.pos - b.pos);
  return positions.map((p) => p.word).join(" ");
}

// Fetch paper data from OpenAlex
async function fetchFromOpenAlex(doi: string): Promise<PaperData | null> {
  try {
    const response = await fetch(
      `https://api.openalex.org/works?filter=doi:${doi}&mailto=papertrail@example.com`
    );
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      return null;
    }

    const work: OpenAlexWork = data.results[0];

    return {
      doi: work.doi,
      title: work.title,
      authors: work.authorships.map((a) => a.author.display_name),
      abstract: work.abstract_inverted_index
        ? getAbstractFromInvertedIndex(work.abstract_inverted_index)
        : undefined,
      year: work.publication_year,
      citations: work.cited_by_count,
      oa_status: work.open_access.is_oa,
      pdf_url: work.open_access.oa_url,
      concepts: work.concepts.map((c) => c.display_name),
      source: "openalex",
    };
  } catch (error) {
    console.error("Error fetching from OpenAlex:", error);
    return null;
  }
}

// Fetch OA status and PDF link from Unpaywall
async function fetchFromUnpaywall(
  doi: string
): Promise<{ oa_status: boolean; pdf_url?: string }> {
  try {
    const response = await fetch(
      `https://api.unpaywall.org/v2/${doi}?email=papertrail@example.com`
    );
    const data: UnpaywallResponse = await response.json();

    return {
      oa_status: data.is_oa,
      pdf_url: data.best_oa_location?.url_for_pdf,
    };
  } catch (error) {
    console.error("Error fetching from Unpaywall:", error);
    return { oa_status: false };
  }
}

// Fetch citation data and embeddings from Semantic Scholar
async function fetchFromSemanticScholar(doi: string): Promise<{
  citations?: number;
  references?: string[];
  embedding?: number[];
}> {
  try {
    const response = await fetch(
      `https://api.semanticscholar.org/graph/v1/paper/${doi}?fields=title,year,citationCount,references,embedding`
    );
    const data: SemanticScholarPaper = await response.json();

    return {
      citations: data.citationCount,
      references: data.references?.map((r) => r.paperId),
      embedding: data.embedding,
    };
  } catch (error) {
    console.error("Error fetching from Semantic Scholar:", error);
    return {};
  }
}

// Fallback to arXiv search
async function searchArXiv(title: string): Promise<PaperData | null> {
  try {
    const response = await fetch(
      `http://export.arxiv.org/api/query?search_query=ti:"${encodeURIComponent(title)}"&max_results=1&sortBy=relevance&sortOrder=descending`
    );
    const xml = await response.text();

    // Simple XML parsing (in production, use a proper XML parser)
    const titleMatch = xml.match(/<title>([^<]+)<\/title>/);
    const authorMatch = xml.match(/<author>([^<]+)<\/author>/);
    const summaryMatch = xml.match(/<summary>([^<]+)<\/summary>/);
    const publishedMatch = xml.match(
      /<published>(\d{4})-(\d{2})-(\d{2})<\/published>/
    );

    if (!titleMatch) return null;

    return {
      title: titleMatch[1].trim(),
      authors: authorMatch ? [authorMatch[1].trim()] : [],
      abstract: summaryMatch ? summaryMatch[1].trim() : undefined,
      year: publishedMatch ? parseInt(publishedMatch[1]) : undefined,
      source: "arxiv",
    };
  } catch (error) {
    console.error("Error searching arXiv:", error);
    return null;
  }
}

// Rate limiting helper
const rateLimiter = {
  openalex: { lastCall: 0, calls: 0 },
  unpaywall: { lastCall: 0, calls: 0 },
  semanticscholar: { lastCall: 0, calls: 0 },
};

async function rateLimitedCall(
  service: keyof typeof rateLimiter,
  fn: () => Promise<any>
) {
  const now = Date.now();
  const limiter = rateLimiter[service];

  // Reset counter if more than 1 second has passed
  if (now - limiter.lastCall > 1000) {
    limiter.calls = 0;
  }

  // Wait if we're at the limit
  if (limiter.calls >= 8) {
    const waitTime = 1000 - (now - limiter.lastCall);
    if (waitTime > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
    limiter.calls = 0;
  }

  limiter.lastCall = now;
  limiter.calls++;

  return fn();
}

export async function POST(request: NextRequest) {
  try {
    const { doiOrTitle, userId } = await request.json();

    if (!doiOrTitle) {
      return NextResponse.json(
        { error: "DOI or title is required" },
        { status: 400 }
      );
    }

    // Step 1: Determine if we have a DOI or need to search
    let doi: string | null = null;
    let paperData: PaperData | null = null;

    if (doiOrTitle.startsWith("10.")) {
      // It's a DOI
      doi = doiOrTitle;
    } else {
      // It's a title, try to resolve DOI
      doi = await resolveDoiFromTitle(doiOrTitle);
    }

    // Step 2: Fetch data from APIs
    if (doi) {
      // Parallel requests to OpenAlex and Unpaywall
      const [openalexData, unpaywallData] = await Promise.all([
        rateLimitedCall("openalex", () => fetchFromOpenAlex(doi!)),
        rateLimitedCall("unpaywall", () => fetchFromUnpaywall(doi!)),
      ]);

      if (openalexData) {
        paperData = {
          ...openalexData,
          oa_status: unpaywallData.oa_status,
          pdf_url: unpaywallData.pdf_url || openalexData.pdf_url,
        };

        // Fetch Semantic Scholar data asynchronously (don't await)
        rateLimitedCall("semanticscholar", () => fetchFromSemanticScholar(doi!))
          .then((s2Data) => {
            if (s2Data.citations || s2Data.references || s2Data.embedding) {
              // Update paper with Semantic Scholar data
              supabase
                .from("papers")
                .update({
                  citations: s2Data.citations,
                  references: s2Data.references,
                  embedding: s2Data.embedding,
                })
                .eq("doi", doi);
            }
          })
          .catch((error) =>
            console.error("Error enriching with Semantic Scholar:", error)
          );
      }
    }

    // Step 3: Fallback to arXiv if no data found
    if (!paperData) {
      paperData = await searchArXiv(doiOrTitle);
    }

    if (!paperData) {
      return NextResponse.json({ error: "Paper not found" }, { status: 404 });
    }

    // Step 4: Save to database
    const { data: savedPaper, error } = await supabase
      .from("papers")
      .upsert({
        doi: paperData.doi,
        title: paperData.title,
        authors: paperData.authors,
        abstract: paperData.abstract,
        year: paperData.year,
        journal: paperData.journal,
        citations: paperData.citations,
        oa_status: paperData.oa_status,
        pdf_url: paperData.pdf_url,
        concepts: paperData.concepts,
        source: paperData.source,
        user_id: userId,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error("Database error:", error);
      return NextResponse.json(
        { error: "Failed to save paper" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      paper: savedPaper,
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
