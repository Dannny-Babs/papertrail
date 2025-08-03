# Advanced Features Implementation

This document outlines the advanced recommendation and search pipeline implemented for Paper Trail, including interest-based recommendations, semantic search, and hybrid ranking.

## 🧠 Advanced Recommendation Pipeline

### Data Capture Strategy

| Data Type | Storage Location | Purpose |
|-----------|------------------|---------|
| **User Interests** | `user_interests` table | Seed recommendations and fine-tune over time |
| **User-Paper Signals** | `user_paper_status` table | Collaborative filtering & personalized ranking |
| **Paper Vectors** | `papers.embedding` (pgvector) | Similar-paper queries in <50ms |
| **Paper Topics** | `papers.topics` (JSONB) | Topic overlap scoring |
| **Popularity Metrics** | `paper_stats` table | Trending/trustworthiness signals |

### Recommendation Pipeline (Nightly Job)

```typescript
// For each active user:
for user in active_users:
    // A. Build interest vector ← weighted avg of topic embeddings
    interest_vec = mean(paper.embedding * weight for weight>0.3)
    
    // B. Candidate pool ← top 3 sources
    1. Similar-vector:  N=200    (pgvector <-> interest_vec)
    2. Topic overlap:   N=200    (papers.topics && user.tags)
    3. Social boost:    N=100    (papers highly rated by followees)
    
    // C. Score & rank
    score =   0.50 * sim_vec
            + 0.25 * topic_overlap
            + 0.15 * followee_rating
            + 0.10 * global_pop
    
    top_20 = heapq.nlargest(20, candidates, key=score)
    push top_20 into `user_recommendations`
```

### Recommendation Types

1. **Hybrid Recommendations** (`type=hybrid`)
   - Combines vector similarity, topic overlap, social signals, and popularity
   - Fallback to cold-start for new users
   - Personalized ranking based on user interests

2. **Vector Similarity** (`type=vector`)
   - Uses SPECTER2 embeddings for semantic similarity
   - Based on papers user rated highly (≥4 stars)
   - 50% weight in hybrid scoring

3. **Topic Overlap** (`type=topic`)
   - Matches user interests with paper topics
   - Uses OpenAlex concept IDs
   - 25% weight in hybrid scoring

4. **Social Boost** (`type=social`)
   - Papers highly rated by users you follow
   - Collaborative filtering approach
   - 15% weight in hybrid scoring

5. **Cold Start** (`type=cold_start`)
   - For new users with <5 rated papers
   - Based on onboarding interests
   - Falls back to global trending

## 🔍 Advanced Search Stack

### Full-Text Search (Postgres)

```sql
-- Full-text search index
ALTER TABLE papers 
ADD COLUMN tsv tsvector 
GENERATED ALWAYS AS (
    to_tsvector('english',
        coalesce(title,'') || ' ' ||
        coalesce(array_to_string(authors, ' '),'') || ' ' ||
        coalesce(abstract,'')
    )
) STORED;

CREATE INDEX papers_tsv_idx ON papers USING gin(tsv);
```

### Semantic Search (pgvector)

```sql
-- Vector similarity search
SELECT id, (1 - (embedding <=> $1)) as similarity
FROM papers 
WHERE embedding IS NOT NULL
ORDER BY embedding <=> $1
LIMIT 200;
```

### Hybrid Search Strategy

```typescript
// 1. Try full-text search first
const ftResults = await fullTextSearch(query, filters)

// 2. If insufficient results, fallback to semantic
if (ftResults.length < 10) {
    const semanticResults = await semanticSearch(query, filters)
    return mergeResults(ftResults, semanticResults)
}

// 3. Final ranking
final_score = 0.6 * ts_rank + 0.3 * sim_vec + 0.1 * citation_count_norm
```

### Search Filters

- **Year Range**: `year_from` and `year_to` parameters
- **Topic Filter**: `topics` array parameter
- **Open Access**: `oa_only` boolean filter
- **Citation Count**: `min_citations` threshold
- **Search Type**: `hybrid`, `fulltext`, `semantic`, `external`

## 📊 Database Schema

### Core Tables

```sql
-- User interests for recommendations
CREATE TABLE user_interests (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    tag_id TEXT NOT NULL, -- OpenAlex concept ID
    tag_name TEXT NOT NULL,
    weight DECIMAL(3,2) DEFAULT 1.0,
    source TEXT DEFAULT 'manual', -- 'manual', 'inferred', 'onboarding'
    created_at TIMESTAMP DEFAULT NOW()
);

-- Enhanced papers table
CREATE TABLE papers (
    id UUID PRIMARY KEY,
    doi TEXT UNIQUE,
    title TEXT NOT NULL,
    authors TEXT[],
    abstract TEXT,
    year INTEGER,
    journal TEXT,
    citations INTEGER DEFAULT 0,
    oa_status BOOLEAN DEFAULT FALSE,
    pdf_url TEXT,
    concepts TEXT[],
    references TEXT[],
    embedding VECTOR(768), -- SPECTER2 embeddings
    topics JSONB, -- [{id: "C123456", name: "Machine Learning", score: 0.8}]
    source TEXT DEFAULT 'openalex',
    user_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- User-paper interactions
CREATE TABLE user_paper_status (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    paper_id UUID REFERENCES papers(id),
    read_status TEXT DEFAULT 'to_read', -- 'to_read', 'reading', 'read'
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review_sentiment TEXT, -- 'positive', 'negative', 'neutral'
    dwell_time INTEGER DEFAULT 0, -- seconds spent reading
    is_bookmarked BOOLEAN DEFAULT FALSE,
    reading_progress INTEGER DEFAULT 0, -- 0-100
    created_at TIMESTAMP DEFAULT NOW()
);

-- Paper statistics (updated nightly)
CREATE TABLE paper_stats (
    id UUID PRIMARY KEY,
    paper_id UUID REFERENCES papers(id),
    weekly_reads INTEGER DEFAULT 0,
    weekly_ratings_avg DECIMAL(3,2) DEFAULT 0,
    monthly_reads INTEGER DEFAULT 0,
    monthly_ratings_avg DECIMAL(3,2) DEFAULT 0,
    total_reads INTEGER DEFAULT 0,
    total_ratings INTEGER DEFAULT 0,
    avg_rating DECIMAL(3,2) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User recommendations (generated nightly)
CREATE TABLE user_recommendations (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    paper_id UUID REFERENCES papers(id),
    score DECIMAL(5,4), -- 0.0000 to 1.0000
    reason TEXT, -- "Because you follow AI Ethics and read Smith 2024..."
    source TEXT, -- 'vector_similarity', 'topic_overlap', 'social_boost'
    generated_at TIMESTAMP DEFAULT NOW()
);
```

### Performance Indexes

```sql
-- Vector similarity search
CREATE INDEX idx_papers_embedding ON papers USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Full-text search
CREATE INDEX idx_papers_tsv ON papers USING gin(tsv);

-- Topic filtering
CREATE INDEX idx_papers_topics ON papers USING gin(topics);

-- User interactions
CREATE INDEX idx_user_paper_status_user_id ON user_paper_status(user_id);
CREATE INDEX idx_user_paper_status_rating ON user_paper_status(rating);

-- Recommendations
CREATE INDEX idx_user_recommendations_user_id ON user_recommendations(user_id);
CREATE INDEX idx_user_recommendations_score ON user_recommendations(score DESC);
```

## 🚀 API Endpoints

### Enhanced Search API

```typescript
GET /api/papers/search?q=CRDTs&type=hybrid&year_from=2020&oa_only=true

Response:
{
  "results": [
    {
      "id": "W1234567890",
      "doi": "10.1038/nature12373",
      "title": "CRDTs in Distributed Editors",
      "authors": ["Author 1", "Author 2"],
      "year": 2023,
      "journal": "Nature",
      "citations": 150,
      "oa_status": true,
      "pdf_url": "https://example.com/paper.pdf",
      "concepts": ["Distributed Systems", "CRDTs"],
      "abstract": "Paper abstract...",
      "similarity_score": 0.85,
      "full_text_score": 0.92,
      "final_score": 0.89
    }
  ],
  "total": 1000,
  "page": 1,
  "per_page": 10,
  "query": "CRDTs",
  "search_type": "hybrid",
  "filters": {
    "year_from": 2020,
    "oa_only": true
  }
}
```

### Advanced Recommendations API

```typescript
GET /api/papers/recommendations?userId=123&type=hybrid&limit=20

Response:
{
  "recommendations": [
    {
      "id": "W1234567890",
      "doi": "10.1038/nature12373",
      "title": "Recommended Paper",
      "authors": ["Author 1", "Author 2"],
      "year": 2023,
      "journal": "Nature",
      "citations": 150,
      "oa_status": true,
      "pdf_url": "https://example.com/paper.pdf",
      "concepts": ["Machine Learning", "AI"],
      "similarity_score": 0.85,
      "topic_overlap_score": 2,
      "social_score": 4.5,
      "final_score": 0.78,
      "reason": "Because you follow AI Ethics and read Smith 2024...",
      "source": "vector_similarity"
    }
  ],
  "type": "hybrid",
  "count": 20,
  "user_id": "123"
}
```

## 🎯 Frontend Integration

### Enhanced AddPaperModal

The `AddPaperModal` now includes:

- **Advanced Filters**: Year range, citation count, open access only
- **Search Types**: Title search, DOI search
- **Hybrid Search**: Combines full-text and semantic search
- **Real-time Results**: Instant search with loading states
- **Quick Add**: Direct paper addition without search

### Search Features

- **Full-text Search**: Fast keyword matching
- **Semantic Search**: Understanding-based search
- **Filter Combinations**: Multiple filter types
- **Pagination**: Efficient result loading
- **Sort Options**: By relevance, citations, year

## 🔧 Implementation Details

### Rate Limiting

```typescript
const rateLimiter = {
  openalex: { lastCall: 0, calls: 0 },
  unpaywall: { lastCall: 0, calls: 0 },
  semanticscholar: { lastCall: 0, calls: 0 }
}

// Ensures we stay under API limits
async function rateLimitedCall(service: keyof typeof rateLimiter, fn: () => Promise<any>) {
  // Implementation with exponential backoff
}
```

### Cold Start Handling

```typescript
// For new users with <5 rated papers
if (!hasEnoughData) {
  recommendations = await getColdStartRecommendations(userInterests)
} else {
  // Full personalized pipeline
  recommendations = await getHybridRecommendations(userId)
}
```

### Privacy Considerations

- Default reviews are public
- Users can mark collections as private
- Follow system respects privacy settings
- Data anonymization for analytics

## 📈 Performance Considerations

### Search Latency Targets

- **Full-text Search**: <10ms
- **Vector Operations**: <30ms with 768-d & ivfflat
- **Hybrid Search**: <50ms combined
- **Recommendations**: <100ms

### Scalability

- **pgvector**: Fine up to ~5M rows
- **Beyond 5M**: Use pg_ivfflat index or shard
- **Caching**: Redis for API responses
- **Background Jobs**: Queue system for enrichment

### Evaluation Loop

- Log every recommendation click
- Nightly A/B ranker tweak
- Track conversion rates
- Monitor user engagement

## 🔮 Future Enhancements

1. **Caching Layer**: Redis cache for API responses
2. **Background Jobs**: Queue system for enrichment tasks
3. **Full-text Search**: Vector similarity search using embeddings
4. **Citation Network**: Visualize paper relationships
5. **Collaborative Filtering**: User-based recommendations
6. **Export Features**: Export library to various formats
7. **Real-time Updates**: WebSocket for live recommendations
8. **A/B Testing**: Recommendation algorithm testing

This implementation provides a robust, scalable foundation for intelligent paper discovery with rich metadata, open access detection, and Netflix-style recommendations—all within the Supabase ecosystem. 