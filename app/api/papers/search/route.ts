import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface SearchFilters {
  year_from?: number;
  year_to?: number;
  topics?: string[];
  oa_only?: boolean;
  min_citations?: number;
  user_id?: string;
}

interface SearchResult {
  id: string;
  doi: string;
  title: string;
  authors: string[];
  year?: number;
  journal?: string;
  citations: number;
  oa_status: boolean;
  pdf_url?: string;
  concepts: string[];
  abstract?: string;
  similarity_score?: number;
  full_text_score?: number;
  final_score?: number;
}

// Rate limiting helper
const rateLimiter = {
  lastCall: 0,
  calls: 0,
};

async function rateLimitedCall(fn: () => Promise<any>) {
  const now = Date.now();

  if (now - rateLimiter.lastCall > 1000) {
    rateLimiter.calls = 0;
  }

  if (rateLimiter.calls >= 8) {
    const waitTime = 1000 - (now - rateLimiter.lastCall);
    if (waitTime > 0) {
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
    rateLimiter.calls = 0;
  }

  rateLimiter.lastCall = now;
  rateLimiter.calls++;

  return fn();
}

// Build search query with filters
function buildSearchQuery(
  query: string,
  filters: SearchFilters,
  page: number,
  perPage: number
) {
  let sqlQuery = `
    SELECT 
      p.id,
      p.doi,
      p.title,
      p.authors,
      p.year,
      p.journal,
      p.citations,
      p.oa_status,
      p.pdf_url,
      p.concepts,
      p.abstract,
      ts_rank(p.tsv, websearch_to_tsquery($1)) as full_text_score
    FROM papers p
    WHERE p.tsv @@ websearch_to_tsquery($1)
  `;

  const params: any[] = [query];
  let paramIndex = 2;

  // Add filters
  if (filters.year_from) {
    sqlQuery += ` AND p.year >= $${paramIndex}`;
    params.push(filters.year_from);
    paramIndex++;
  }

  if (filters.year_to) {
    sqlQuery += ` AND p.year <= $${paramIndex}`;
    params.push(filters.year_to);
    paramIndex++;
  }

  if (filters.oa_only) {
    sqlQuery += ` AND p.oa_status = true`;
  }

  if (filters.min_citations) {
    sqlQuery += ` AND p.citations >= $${paramIndex}`;
    params.push(filters.min_citations);
    paramIndex++;
  }

  if (filters.topics && filters.topics.length > 0) {
    sqlQuery += ` AND p.topics ?| $${paramIndex}`;
    params.push(filters.topics);
    paramIndex++;
  }

  // Add ordering and pagination
  sqlQuery += `
    ORDER BY full_text_score DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
  `;
  params.push(perPage, (page - 1) * perPage);

  return { sqlQuery, params };
}

// Semantic search using embeddings
async function semanticSearch(
  query: string,
  filters: SearchFilters,
  page: number,
  perPage: number
) {
  try {
    // Get embedding for the query (in production, use OpenAI text-embedding-3-small)
    const queryEmbedding = await getQueryEmbedding(query);

    let sqlQuery = `
      SELECT 
        p.id,
        p.doi,
        p.title,
        p.authors,
        p.year,
        p.journal,
        p.citations,
        p.oa_status,
        p.pdf_url,
        p.concepts,
        p.abstract,
        (1 - (p.embedding <=> $1)) as similarity_score
      FROM papers p
      WHERE p.embedding IS NOT NULL
    `;

    const params: any[] = [queryEmbedding];
    let paramIndex = 2;

    // Add filters
    if (filters.year_from) {
      sqlQuery += ` AND p.year >= $${paramIndex}`;
      params.push(filters.year_from);
      paramIndex++;
    }

    if (filters.year_to) {
      sqlQuery += ` AND p.year <= $${paramIndex}`;
      params.push(filters.year_to);
      paramIndex++;
    }

    if (filters.oa_only) {
      sqlQuery += ` AND p.oa_status = true`;
    }

    if (filters.min_citations) {
      sqlQuery += ` AND p.citations >= $${paramIndex}`;
      params.push(filters.min_citations);
      paramIndex++;
    }

    if (filters.topics && filters.topics.length > 0) {
      sqlQuery += ` AND p.topics ?| $${paramIndex}`;
      params.push(filters.topics);
      paramIndex++;
    }

    sqlQuery += `
      ORDER BY similarity_score DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    params.push(perPage, (page - 1) * perPage);

    const { data, error } = await supabase.rpc("exec_sql", {
      sql: sqlQuery,
      params: params,
    });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Semantic search error:", error);
    return [];
  }
}

// Get embedding for query (placeholder - in production use OpenAI)
async function getQueryEmbedding(query: string): Promise<number[]> {
  // Placeholder - in production, call OpenAI text-embedding-3-small
  // For now, return a zero vector
  return new Array(768).fill(0);
}

// Hybrid search combining full-text and semantic
async function hybridSearch(
  query: string,
  filters: SearchFilters,
  page: number,
  perPage: number
) {
  // First try full-text search
  const { sqlQuery, params } = buildSearchQuery(query, filters, page, perPage);

  const { data: ftResults, error: ftError } = await supabase.rpc("exec_sql", {
    sql: sqlQuery,
    params: params,
  });

  if (ftError) {
    console.error("Full-text search error:", ftError);
    return [];
  }

  // If we have good full-text results, return them
  if (ftResults && ftResults.length >= Math.min(10, perPage)) {
    return ftResults.map((result: any) => ({
      ...result,
      final_score: result.full_text_score * 0.6 + (result.citations || 0) * 0.1,
    }));
  }

  // Fallback to semantic search
  const semanticResults = await semanticSearch(query, filters, page, perPage);

  return semanticResults.map((result: any) => ({
    ...result,
    final_score: result.similarity_score * 0.3 + (result.citations || 0) * 0.1,
  }));
}

// OpenAlex search for external papers
async function openAlexSearch(
  query: string,
  filters: SearchFilters,
  page: number,
  perPage: number
) {
  try {
    let openAlexQuery = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}&mailto=papertrail@example.com`;

    // Add filters
    if (filters.oa_only) {
      openAlexQuery += "&filter=is_oa:true";
    }

    if (filters.year_from) {
      openAlexQuery += `&filter=from_publication_date:${filters.year_from}-01-01`;
    }

    if (filters.year_to) {
      openAlexQuery += `&filter=until_publication_date:${filters.year_to}-12-31`;
    }

    openAlexQuery += "&sort=cited_by_count:desc";

    const response = await rateLimitedCall(() => fetch(openAlexQuery));
    const data = await response.json();

    if (!data.results) {
      return [];
    }

    return data.results.map((work: any) => ({
      id: work.id,
      doi: work.doi,
      title: work.title,
      authors: work.authorships?.map((a: any) => a.author.display_name) || [],
      year: work.publication_year,
      journal: work.primary_location?.source?.display_name,
      citations: work.cited_by_count,
      oa_status: work.open_access?.is_oa || false,
      pdf_url: work.open_access?.oa_url,
      concepts: work.concepts?.map((c: any) => c.display_name) || [],
      abstract: work.abstract_inverted_index
        ? getAbstractFromInvertedIndex(work.abstract_inverted_index)
        : undefined,
      source: "openalex",
    }));
  } catch (error) {
    console.error("OpenAlex search error:", error);
    return [];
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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const page = parseInt(searchParams.get("page") || "1");
    const perPage = parseInt(searchParams.get("per_page") || "10");
    const searchType = searchParams.get("type") || "hybrid"; // 'hybrid', 'fulltext', 'semantic', 'external'

    // Parse filters
    const filters: SearchFilters = {
      year_from: searchParams.get("year_from")
        ? parseInt(searchParams.get("year_from")!)
        : undefined,
      year_to: searchParams.get("year_to")
        ? parseInt(searchParams.get("year_to")!)
        : undefined,
      topics: searchParams.get("topics")?.split(",") || undefined,
      oa_only: searchParams.get("oa_only") === "true",
      min_citations: searchParams.get("min_citations")
        ? parseInt(searchParams.get("min_citations")!)
        : undefined,
      user_id: searchParams.get("user_id") || undefined,
    };

    if (!query) {
      return NextResponse.json(
        { error: "Search query is required" },
        { status: 400 }
      );
    }

    let results: SearchResult[] = [];
    let total = 0;

    switch (searchType) {
      case "hybrid":
        results = await hybridSearch(query, filters, page, perPage);
        break;

      case "fulltext":
        const { sqlQuery, params } = buildSearchQuery(
          query,
          filters,
          page,
          perPage
        );
        const { data: ftData } = await supabase.rpc("exec_sql", {
          sql: sqlQuery,
          params,
        });
        results = ftData || [];
        break;

      case "semantic":
        results = await semanticSearch(query, filters, page, perPage);
        break;

      case "external":
        results = await openAlexSearch(query, filters, page, perPage);
        break;

      default:
        results = await hybridSearch(query, filters, page, perPage);
    }

    // Get total count for pagination
    if (searchType !== "external") {
      const countQuery = `
        SELECT COUNT(*) as total
        FROM papers p
        WHERE p.tsv @@ websearch_to_tsquery($1)
      `;
      const { data: countData } = await supabase.rpc("exec_sql", {
        sql: countQuery,
        params: [query],
      });
      total = countData?.[0]?.total || 0;
    }

    return NextResponse.json({
      results,
      total,
      page,
      per_page: perPage,
      query,
      search_type: searchType,
      filters,
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
