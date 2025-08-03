import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface RecommendationResult {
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
  similarity_score?: number;
  topic_overlap_score?: number;
  social_score?: number;
  final_score?: number;
  reason: string;
  source:
    | "vector_similarity"
    | "topic_overlap"
    | "social_boost"
    | "global_popularity";
}

interface UserInterest {
  tag_id: string;
  tag_name: string;
  weight: number;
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

// Get user's interest vector
async function getUserInterestVector(userId: string): Promise<number[] | null> {
  try {
    const { data, error } = await supabase.rpc("get_user_interest_vector", {
      user_uuid: userId,
    });

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error getting user interest vector:", error);
    return null;
  }
}

// Get user's interests/topics
async function getUserInterests(userId: string): Promise<UserInterest[]> {
  try {
    const { data, error } = await supabase
      .from("user_interests")
      .select("tag_id, tag_name, weight")
      .eq("user_id", userId)
      .gte("weight", 0.3)
      .order("weight", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error getting user interests:", error);
    return [];
  }
}

// Vector similarity search
async function getVectorSimilarityCandidates(
  interestVector: number[],
  limit: number = 200
): Promise<RecommendationResult[]> {
  try {
    const { data, error } = await supabase.rpc("exec_sql", {
      sql: `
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
          (1 - (p.embedding <=> $1)) as similarity_score
        FROM papers p
        WHERE p.embedding IS NOT NULL
        ORDER BY p.embedding <=> $1
        LIMIT $2
      `,
      params: [interestVector, limit],
    });

    if (error) throw error;

    return (data || []).map((result: any) => ({
      ...result,
      source: "vector_similarity" as const,
      reason: "Similar to papers you rated highly",
    }));
  } catch (error) {
    console.error("Vector similarity search error:", error);
    return [];
  }
}

// Topic overlap search
async function getTopicOverlapCandidates(
  userInterests: UserInterest[],
  limit: number = 200
): Promise<RecommendationResult[]> {
  try {
    const topicIds = userInterests.map((interest) => interest.tag_id);

    if (topicIds.length === 0) return [];

    const { data, error } = await supabase.rpc("exec_sql", {
      sql: `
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
          COUNT(*) as topic_overlap_score
        FROM papers p
        WHERE p.topics ?| $1
        GROUP BY p.id, p.doi, p.title, p.authors, p.year, p.journal, p.citations, p.oa_status, p.pdf_url, p.concepts
        ORDER BY topic_overlap_score DESC
        LIMIT $2
      `,
      params: [topicIds, limit],
    });

    if (error) throw error;

    return (data || []).map((result: any) => ({
      ...result,
      source: "topic_overlap" as const,
      reason: `Similar to your interests in ${userInterests
        .slice(0, 2)
        .map((i) => i.tag_name)
        .join(", ")}`,
    }));
  } catch (error) {
    console.error("Topic overlap search error:", error);
    return [];
  }
}

// Social boost (papers highly rated by followees)
async function getSocialBoostCandidates(
  userId: string,
  limit: number = 100
): Promise<RecommendationResult[]> {
  try {
    const { data, error } = await supabase.rpc("exec_sql", {
      sql: `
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
          AVG(ups.rating) as social_score
        FROM papers p
        JOIN user_paper_status ups ON p.id = ups.paper_id
        JOIN user_follows uf ON ups.user_id = uf.following_id
        WHERE uf.follower_id = $1
        AND ups.rating >= 4
        GROUP BY p.id, p.doi, p.title, p.authors, p.year, p.journal, p.citations, p.oa_status, p.pdf_url, p.concepts
        ORDER BY social_score DESC
        LIMIT $2
      `,
      params: [userId, limit],
    });

    if (error) throw error;

    return (data || []).map((result: any) => ({
      ...result,
      source: "social_boost" as const,
      reason: "Highly rated by people you follow",
    }));
  } catch (error) {
    console.error("Social boost search error:", error);
    return [];
  }
}

// Global popularity (trending papers)
async function getGlobalPopularityCandidates(
  limit: number = 50
): Promise<RecommendationResult[]> {
  try {
    const { data, error } = await supabase.rpc("exec_sql", {
      sql: `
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
          ps.weekly_reads as popularity_score
        FROM papers p
        JOIN paper_stats ps ON p.id = ps.paper_id
        WHERE ps.weekly_reads > 0
        ORDER BY ps.weekly_reads DESC
        LIMIT $1
      `,
      params: [limit],
    });

    if (error) throw error;

    return (data || []).map((result: any) => ({
      ...result,
      source: "global_popularity" as const,
      reason: "Trending this week",
    }));
  } catch (error) {
    console.error("Global popularity search error:", error);
    return [];
  }
}

// Score and rank candidates
function scoreAndRankCandidates(
  candidates: RecommendationResult[],
  userInterests: UserInterest[]
): RecommendationResult[] {
  return candidates
    .map((candidate) => {
      let finalScore = 0;

      // Vector similarity score (50% weight)
      if (candidate.similarity_score) {
        finalScore += candidate.similarity_score * 0.5;
      }

      // Topic overlap score (25% weight)
      if (candidate.topic_overlap_score) {
        finalScore += Math.min(candidate.topic_overlap_score / 5, 1) * 0.25;
      }

      // Social score (15% weight)
      if (candidate.social_score) {
        finalScore += (candidate.social_score / 5) * 0.15;
      }

      // Popularity score (10% weight)
      if (candidate.popularity_score) {
        finalScore += Math.min(candidate.popularity_score / 100, 1) * 0.1;
      }

      return {
        ...candidate,
        final_score: finalScore,
      };
    })
    .sort((a, b) => (b.final_score || 0) - (a.final_score || 0));
}

// Remove duplicates and limit results
function deduplicateAndLimit(
  candidates: RecommendationResult[],
  limit: number = 20
): RecommendationResult[] {
  const seen = new Set<string>();
  const unique: RecommendationResult[] = [];

  for (const candidate of candidates) {
    if (!seen.has(candidate.id)) {
      seen.add(candidate.id);
      unique.push(candidate);
    }
  }

  return unique.slice(0, limit);
}

// Cold start recommendations for new users
async function getColdStartRecommendations(
  userInterests: UserInterest[]
): Promise<RecommendationResult[]> {
  try {
    if (userInterests.length === 0) {
      // Return global trending papers
      return await getGlobalPopularityCandidates(20);
    }

    // Return papers matching user's onboarding interests
    const topicIds = userInterests.map((interest) => interest.tag_id);

    const { data, error } = await supabase.rpc("exec_sql", {
      sql: `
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
          p.concepts
        FROM papers p
        WHERE p.topics ?| $1
        ORDER BY p.citations DESC
        LIMIT 20
      `,
      params: [topicIds],
    });

    if (error) throw error;

    return (data || []).map((result: any) => ({
      ...result,
      source: "cold_start" as const,
      reason: `Based on your interests in ${userInterests
        .slice(0, 2)
        .map((i) => i.tag_name)
        .join(", ")}`,
    }));
  } catch (error) {
    console.error("Cold start recommendations error:", error);
    return await getGlobalPopularityCandidates(20);
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const type = searchParams.get("type") || "hybrid"; // 'hybrid', 'vector', 'topic', 'social', 'cold_start'
    const paperId = searchParams.get("paperId");
    const concepts = searchParams.get("concepts")?.split(",") || [];
    const limit = parseInt(searchParams.get("limit") || "20");

    if (!userId && type !== "cold_start") {
      return NextResponse.json(
        { error: "User ID is required for personalized recommendations" },
        { status: 400 }
      );
    }

    let recommendations: RecommendationResult[] = [];

    switch (type) {
      case "hybrid":
        // Full recommendation pipeline
        const [interestVector, userInterests] = await Promise.all([
          getUserInterestVector(userId!),
          getUserInterests(userId!),
        ]);

        // Check if user has enough data for personalized recommendations
        const hasEnoughData = interestVector && userInterests.length > 0;

        if (!hasEnoughData) {
          recommendations = await getColdStartRecommendations(userInterests);
        } else {
          // Get candidates from different sources
          const [
            vectorCandidates,
            topicCandidates,
            socialCandidates,
            popularityCandidates,
          ] = await Promise.all([
            getVectorSimilarityCandidates(interestVector, 200),
            getTopicOverlapCandidates(userInterests, 200),
            getSocialBoostCandidates(userId!, 100),
            getGlobalPopularityCandidates(50),
          ]);

          // Combine and rank
          const allCandidates = [
            ...vectorCandidates,
            ...topicCandidates,
            ...socialCandidates,
            ...popularityCandidates,
          ];

          recommendations = scoreAndRankCandidates(
            allCandidates,
            userInterests
          );
          recommendations = deduplicateAndLimit(recommendations, limit);
        }
        break;

      case "vector":
        const vector = await getUserInterestVector(userId!);
        if (vector) {
          recommendations = await getVectorSimilarityCandidates(vector, limit);
        }
        break;

      case "topic":
        const interests = await getUserInterests(userId!);
        recommendations = await getTopicOverlapCandidates(interests, limit);
        break;

      case "social":
        recommendations = await getSocialBoostCandidates(userId!, limit);
        break;

      case "cold_start":
        const coldStartInterests = await getUserInterests(userId || "");
        recommendations = await getColdStartRecommendations(coldStartInterests);
        break;

      case "similar":
        if (paperId) {
          // Get similar papers to a specific paper
          const { data: paper } = await supabase
            .from("papers")
            .select("embedding")
            .eq("id", paperId)
            .single();

          if (paper?.embedding) {
            const { data, error } = await supabase.rpc("get_similar_papers", {
              paper_embedding: paper.embedding,
              limit_count: limit,
            });

            if (!error && data) {
              recommendations = data.map((result: any) => ({
                ...result,
                source: "similar_paper" as const,
                reason: "Similar to the paper you viewed",
              }));
            }
          }
        }
        break;

      default:
        recommendations = await getColdStartRecommendations([]);
    }

    return NextResponse.json({
      recommendations,
      type,
      count: recommendations.length,
      user_id: userId,
    });
  } catch (error) {
    console.error("Recommendations API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
