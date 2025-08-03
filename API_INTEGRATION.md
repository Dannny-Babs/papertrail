# Paper Trail API Integration

This document outlines the implementation of the research paper API integration for Paper Trail, using the recommended "Best-of" API stack.

## 🏗️ API Architecture

### Core APIs Used

1. **OpenAlex** - Primary metadata source
   - Base URL: `https://api.openalex.org`
   - Rate Limit: 100k req/day, 10 req/sec
   - No authentication required
   - Provides: titles, authors, abstracts, citations, concepts, OA status

2. **Unpaywall** - Open access detection
   - Base URL: `https://api.unpaywall.org/v2`
   - Rate Limit: 100k req/day
   - No authentication required
   - Provides: OA status, legal PDF URLs

3. **Semantic Scholar** - Citation graph & embeddings
   - Base URL: `https://api.semanticscholar.org/graph/v1`
   - Rate Limit: 100 req/5min (unauth), 1000 req/5min (with key)
   - Provides: citations, references, SPECTER2 embeddings

4. **arXiv** - Preprint fallback
   - Base URL: `http://export.arxiv.org/api/query`
   - Rate Limit: 1 req/3sec (polite)
   - No authentication required
   - Provides: preprint metadata

## 📁 API Routes

### `/api/papers/add` - Add Paper to Library

**POST** `/api/papers/add`

Adds a paper to the user's library by DOI or title.

**Request Body:**
```json
{
  "doiOrTitle": "10.1038/nature12373",
  "userId": "user-123"
}
```

**Response:**
```json
{
  "success": true,
  "paper": {
    "id": "paper-123",
    "doi": "10.1038/nature12373",
    "title": "Paper Title",
    "authors": ["Author 1", "Author 2"],
    "abstract": "Paper abstract...",
    "year": 2023,
    "journal": "Nature",
    "citations": 150,
    "oa_status": true,
    "pdf_url": "https://example.com/paper.pdf",
    "concepts": ["Machine Learning", "AI"],
    "source": "openalex"
  }
}
```

**Flow:**
1. Determine if input is DOI or title
2. If title, resolve DOI using OpenAlex search
3. Fetch metadata from OpenAlex (parallel with Unpaywall)
4. Get OA status and PDF link from Unpaywall
5. Save to database
6. Asynchronously enrich with Semantic Scholar data

### `/api/papers/search` - Search Papers

**GET** `/api/papers/search?q=query&page=1&per_page=10&filter=all`

Searches for papers using OpenAlex.

**Query Parameters:**
- `q` (required): Search query
- `page` (optional): Page number (default: 1)
- `per_page` (optional): Results per page (default: 10)
- `filter` (optional): Filter type - "all", "oa", "recent"

**Response:**
```json
{
  "results": [
    {
      "id": "W1234567890",
      "doi": "10.1038/nature12373",
      "title": "Paper Title",
      "authors": ["Author 1", "Author 2"],
      "year": 2023,
      "journal": "Nature",
      "citations": 150,
      "oa_status": true,
      "pdf_url": "https://example.com/paper.pdf",
      "concepts": ["Machine Learning", "AI"],
      "abstract": "Paper abstract..."
    }
  ],
  "total": 1000,
  "page": 1,
  "per_page": 10,
  "query": "machine learning"
}
```

### `/api/papers/recommendations` - Get Recommendations

**GET** `/api/papers/recommendations?userId=123&type=history&paperId=456&concepts=ML,AI`

Provides paper recommendations based on user history, concepts, or similar papers.

**Query Parameters:**
- `userId` (optional): User ID for history-based recommendations
- `type` (optional): Recommendation type - "history", "concepts", "similar"
- `paperId` (optional): Paper ID for similar paper recommendations
- `concepts` (optional): Comma-separated concepts for concept-based recommendations

**Response:**
```json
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
      "reason": "Similar to your interests in Machine Learning"
    }
  ],
  "type": "history",
  "count": 10
}
```

## 🔧 Implementation Details

### Rate Limiting

All API calls use a rate limiting helper to stay within API limits:

```typescript
const rateLimiter = {
  openalex: { lastCall: 0, calls: 0 },
  unpaywall: { lastCall: 0, calls: 0 },
  semanticscholar: { lastCall: 0, calls: 0 }
}

async function rateLimitedCall(service: keyof typeof rateLimiter, fn: () => Promise<any>) {
  // Implementation ensures we stay under rate limits
}
```

### Error Handling

- Graceful fallbacks when APIs are unavailable
- Retry logic for transient failures
- Comprehensive error logging
- User-friendly error messages

### Data Transformation

- OpenAlex inverted index abstracts are reconstructed
- DOI resolution for titles without DOIs
- Consistent data structure across all sources
- Embedding vector storage for recommendations

## 🎯 Usage Examples

### Adding a Paper by DOI

```typescript
const response = await fetch('/api/papers/add', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    doiOrTitle: '10.1038/nature12373',
    userId: 'user-123'
  })
})
```

### Searching for Papers

```typescript
const response = await fetch('/api/papers/search?q=machine learning&filter=oa&per_page=20')
const data = await response.json()
```

### Getting Recommendations

```typescript
const response = await fetch('/api/papers/recommendations?userId=123&type=history')
const data = await response.json()
```

## 🚀 Frontend Integration

### AddPaperModal Component

The `AddPaperModal` component provides a user-friendly interface for:

- Searching papers by title or DOI
- Viewing search results with metadata
- Quick adding papers directly
- Accessing PDF links and DOIs

### Library Page Integration

The library page now includes:

- "Add Papers" button that opens the modal
- Integration with the search and add APIs
- Real-time paper addition to the library

## 📊 Database Schema

The papers table should include:

```sql
CREATE TABLE papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doi TEXT UNIQUE,
  title TEXT NOT NULL,
  authors TEXT[],
  abstract TEXT,
  year INTEGER,
  journal TEXT,
  citations INTEGER,
  oa_status BOOLEAN DEFAULT FALSE,
  pdf_url TEXT,
  concepts TEXT[],
  references TEXT[],
  embedding VECTOR(768), -- For Semantic Scholar embeddings
  source TEXT, -- 'openalex', 'arxiv', 'manual'
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🔮 Future Enhancements

1. **Caching Layer**: Redis cache for API responses
2. **Background Jobs**: Queue system for enrichment tasks
3. **Full-text Search**: Vector similarity search using embeddings
4. **Citation Network**: Visualize paper relationships
5. **Collaborative Filtering**: User-based recommendations
6. **Export Features**: Export library to various formats

## 🛠️ Environment Variables

Required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 📈 Performance Considerations

- Parallel API calls where possible
- Rate limiting to stay under API caps
- Asynchronous enrichment to avoid blocking
- Efficient data transformation
- Proper error handling and fallbacks

This implementation provides a robust, scalable foundation for paper management with rich metadata, open access detection, and intelligent recommendations. 