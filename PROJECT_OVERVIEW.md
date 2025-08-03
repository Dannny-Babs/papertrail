# Paper Trail - Research Paper Management Platform

## 📋 Project Overview

Paper Trail is a comprehensive research paper management platform built with Next.js 15, TypeScript, and Supabase. The platform provides intelligent paper discovery, advanced search capabilities, personalized recommendations, and a complete library management system.

## 🏗️ Architecture

### **Tech Stack**
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS 4, Radix UI components
- **Database**: Supabase (PostgreSQL with pgvector)
- **Authentication**: Supabase Auth
- **Icons**: Lucide React, Solar Icons
- **Forms**: React Hook Form with Zod validation
- **Notifications**: Sonner toast notifications

### **Key Dependencies**
```json
{
  "@radix-ui/react-dialog": "^1.1.14",
  "@radix-ui/react-dropdown-menu": "^2.1.15",
  "@radix-ui/react-tabs": "^1.1.12",
  "@supabase/supabase-js": "^2.39.0",
  "lucide-react": "^0.536.0",
  "react-hook-form": "^7.61.1",
  "zod": "^4.0.14"
}
```

## 🎯 Core Features

### **1. Authentication & Onboarding**
- **Multi-step onboarding** with interest selection
- **Email verification** system
- **Profile creation** with avatar selection
- **Interest-based** initial recommendations

### **2. Dashboard**
- **Personalized recommendations** with 5-star rating system
- **Reading progress** tracking
- **Social feed** showing peer activities
- **Discovery section** for trending papers
- **Continue reading** section for in-progress papers

### **3. Advanced Search & Discovery**
- **Hybrid search** combining full-text and semantic search
- **Advanced filters**: year range, citation count, open access
- **Multiple search types**: title, DOI, semantic
- **Real-time results** with loading states
- **External API integration**: OpenAlex, Unpaywall, Semantic Scholar

### **4. Library Management**
- **Paper organization** with collections
- **Reading progress** tracking
- **Rating system** (1-5 stars)
- **Bookmarking** and tagging
- **Grid/List view** modes
- **Advanced filtering** and sorting

### **5. Intelligent Recommendations**
- **Vector similarity** using SPECTER2 embeddings
- **Topic overlap** based on user interests
- **Social signals** from followed users
- **Cold start** handling for new users
- **Hybrid ranking** algorithm

## 📁 Project Structure

```
papertrail/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes
│   │   ├── login/
│   │   ├── signup/
│   │   └── verify/
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication APIs
│   │   ├── onboarding/           # Onboarding APIs
│   │   └── papers/               # Paper management APIs
│   │       ├── add/              # Add papers to library
│   │       ├── search/           # Advanced search
│   │       └── recommendations/  # Intelligent recommendations
│   ├── dashboard/                # Main dashboard
│   │   ├── library/              # Library management
│   │   │   ├── [id]/            # Individual paper details
│   │   │   ├── collections/      # Collection management
│   │   │   └── progress/         # Reading progress
│   │   └── page.tsx             # Dashboard home
│   ├── onboarding/               # Onboarding flow
│   └── types/                    # TypeScript type definitions
├── components/                    # React components
│   ├── auth/                     # Authentication components
│   ├── dashboard/                # Dashboard components
│   │   ├── AddPaperModal.tsx    # Advanced paper addition
│   │   ├── PaperCard.tsx        # Paper display component
│   │   ├── RecommendationsSection.tsx
│   │   └── ...
│   ├── onboarding/               # Onboarding components
│   └── ui/                       # Reusable UI components
│       ├── dialog.tsx           # Dialog component
│       ├── button.tsx           # Button component
│       └── ...
├── hooks/                        # Custom React hooks
├── lib/                          # Utility libraries
└── public/                       # Static assets
```

## 🔧 Core Components

### **1. AddPaperModal**
Advanced paper addition with:
- **Search types**: Title and DOI search
- **Advanced filters**: Year, citations, open access
- **Quick add**: Direct paper addition
- **Rich results**: Paper metadata and actions
- **Dialog interface**: Proper modal implementation

### **2. PaperCard**
Enhanced paper display with:
- **5-star rating system**
- **Quick actions**: Add to library, view details, share
- **Progress tracking**: Reading progress indicator
- **Metadata display**: Authors, year, citations, tags
- **Responsive design**: Works on all screen sizes

### **3. RecommendationsSection**
Intelligent recommendations with:
- **Multiple tabs**: Top rated, trending, personalized
- **Hybrid ranking**: Vector similarity + topic overlap
- **Social signals**: Peer recommendations
- **Real-time updates**: Dynamic recommendation loading

### **4. Library Management**
Complete library system with:
- **Grid/List views**: Flexible display modes
- **Advanced filtering**: Tags, search, date ranges
- **Collections**: Paper organization
- **Progress tracking**: Reading status and progress
- **Bulk actions**: Multi-select operations

## 🗄️ Database Schema

### **Core Tables**
```sql
-- User interests for recommendations
CREATE TABLE user_interests (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    tag_id TEXT NOT NULL, -- OpenAlex concept ID
    tag_name TEXT NOT NULL,
    weight DECIMAL(3,2) DEFAULT 1.0,
    source TEXT DEFAULT 'manual'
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
    source TEXT DEFAULT 'openalex'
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
    UNIQUE(user_id, paper_id)
);

-- Collections
CREATE TABLE collections (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    name TEXT NOT NULL,
    description TEXT,
    is_public BOOLEAN DEFAULT TRUE
);

-- Paper statistics (updated nightly)
CREATE TABLE paper_stats (
    id UUID PRIMARY KEY,
    paper_id UUID REFERENCES papers(id),
    weekly_reads INTEGER DEFAULT 0,
    weekly_ratings_avg DECIMAL(3,2) DEFAULT 0,
    total_reads INTEGER DEFAULT 0,
    total_ratings INTEGER DEFAULT 0,
    avg_rating DECIMAL(3,2) DEFAULT 0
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

### **Performance Indexes**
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

### **Paper Management APIs**

#### **1. Add Paper** (`POST /api/papers/add`)
```typescript
// Adds paper to library with metadata enrichment
{
  "doiOrTitle": "10.1038/nature12373",
  "userId": "user-uuid"
}

// Response
{
  "success": true,
  "paper": {
    "id": "paper-uuid",
    "title": "Paper Title",
    "authors": ["Author 1", "Author 2"],
    "doi": "10.1038/nature12373",
    "year": 2023,
    "citations": 150,
    "oa_status": true,
    "pdf_url": "https://example.com/paper.pdf",
    "concepts": ["Machine Learning", "AI"],
    "embedding": [0.1, 0.2, ...], // 768-dim vector
    "topics": [{"id": "C123456", "name": "Machine Learning", "score": 0.8}]
  }
}
```

#### **2. Advanced Search** (`GET /api/papers/search`)
```typescript
// Query parameters
{
  "q": "CRDTs in distributed editors",
  "type": "hybrid", // 'hybrid', 'fulltext', 'semantic', 'external'
  "year_from": 2020,
  "year_to": 2024,
  "oa_only": true,
  "min_citations": 10,
  "page": 1,
  "per_page": 10
}

// Response
{
  "results": [...],
  "total": 1000,
  "page": 1,
  "per_page": 10,
  "query": "CRDTs",
  "search_type": "hybrid",
  "filters": {...}
}
```

#### **3. Intelligent Recommendations** (`GET /api/papers/recommendations`)
```typescript
// Query parameters
{
  "userId": "user-uuid",
  "type": "hybrid", // 'hybrid', 'vector', 'topic', 'social', 'cold_start'
  "limit": 20
}

// Response
{
  "recommendations": [
    {
      "id": "paper-uuid",
      "title": "Recommended Paper",
      "authors": ["Author 1", "Author 2"],
      "year": 2023,
      "citations": 150,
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
  "user_id": "user-uuid"
}
```

## 🧠 Advanced Features

### **1. Hybrid Search Pipeline**
- **Full-text search**: Postgres tsvector for keyword matching
- **Semantic search**: SPECTER2 embeddings for understanding
- **External APIs**: OpenAlex, Unpaywall, Semantic Scholar
- **Intelligent ranking**: Combines multiple signals

### **2. Recommendation Engine**
- **Vector similarity**: 50% weight using SPECTER2 embeddings
- **Topic overlap**: 25% weight based on user interests
- **Social signals**: 15% weight from followed users
- **Popularity**: 10% weight from global trends
- **Cold start**: Fallback for new users

### **3. Data Enrichment**
- **OpenAlex**: Metadata, concepts, citations
- **Unpaywall**: Open access status and PDF links
- **Semantic Scholar**: Embeddings and citation graph
- **arXiv**: Preprint metadata and fallback

### **4. Performance Optimizations**
- **pgvector**: Fast vector similarity search
- **GIN indexes**: Efficient full-text search
- **Rate limiting**: API call management
- **Caching**: Redis-ready architecture

## 🎨 UI/UX Design

### **Color Scheme**
```css
/* Primary Colors */
--primary: #5F4632;     /* Brown */
--secondary: #E4D4C7;   /* Light Brown */
--accent: #F7F2EF;      /* Cream */
--background: #FFFFFF;   /* White */

/* Status Colors */
--success: #10B981;      /* Green */
--warning: #F59E0B;      /* Amber */
--error: #EF4444;        /* Red */
```

### **Component Design**
- **Consistent spacing**: 4px grid system
- **Typography**: Inter font family
- **Icons**: Lucide React for consistency
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Mobile-first design approach

### **Accessibility**
- **Keyboard navigation**: Full keyboard support
- **Screen readers**: Proper ARIA labels
- **Color contrast**: WCAG AA compliant
- **Focus management**: Clear focus indicators

## 🔒 Security & Privacy

### **Authentication**
- **Supabase Auth**: Secure user management
- **Email verification**: Required for new accounts
- **Session management**: Secure token handling
- **Password policies**: Strong password requirements

### **Data Protection**
- **Environment variables**: Secure configuration
- **API rate limiting**: Prevents abuse
- **Input validation**: Zod schema validation
- **SQL injection protection**: Parameterized queries

### **Privacy Controls**
- **Public/private collections**: User-controlled visibility
- **Data anonymization**: Analytics without PII
- **GDPR compliance**: Data export and deletion
- **Follow system**: Respects privacy settings

## 📊 Performance Metrics

### **Target Latencies**
- **Full-text search**: <10ms
- **Vector operations**: <30ms
- **Hybrid search**: <50ms
- **Recommendations**: <100ms
- **Page load**: <2s

### **Scalability**
- **Database**: Up to 5M papers with pgvector
- **Caching**: Redis for API responses
- **CDN**: Static asset delivery
- **Background jobs**: Queue system for enrichment

## 🚀 Deployment

### **Environment Setup**
```bash
# Required environment variables
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### **Database Setup**
```bash
# Run the database schema
psql -h your_host -U your_user -d your_db -f database_schema.sql
```

### **Development**
```bash
npm install
npm run dev
```

### **Production**
```bash
npm run build
npm start
```

## 🔮 Future Enhancements

### **Planned Features**
1. **Real-time collaboration**: Shared reading sessions
2. **Citation network**: Visual paper relationships
3. **Export functionality**: Multiple format support
4. **Mobile app**: React Native companion
5. **Advanced analytics**: Reading insights and trends

### **Technical Improvements**
1. **Redis caching**: API response caching
2. **Background jobs**: Queue system for enrichment
3. **WebSocket**: Real-time updates
4. **A/B testing**: Recommendation algorithm testing
5. **Monitoring**: Performance and error tracking

## 📈 Success Metrics

### **User Engagement**
- **Daily active users**: Target 10K+
- **Papers added per user**: Average 50+
- **Reading completion rate**: 70%+
- **Recommendation click-through**: 25%+

### **Technical Performance**
- **Search response time**: <50ms average
- **Recommendation accuracy**: 80%+ relevance
- **System uptime**: 99.9%+
- **Error rate**: <0.1%

## 🎯 Project Status

### **✅ Completed Features**
- ✅ Authentication and onboarding system
- ✅ Dashboard with personalized recommendations
- ✅ Advanced search with multiple APIs
- ✅ Library management with collections
- ✅ Paper rating and progress tracking
- ✅ Intelligent recommendation engine
- ✅ Responsive UI with accessibility
- ✅ Database schema with performance indexes
- ✅ API endpoints with rate limiting
- ✅ Dialog-based paper addition modal

### **🔄 In Progress**
- 🔄 Real-time collaboration features
- 🔄 Advanced analytics dashboard
- 🔄 Mobile app development
- 🔄 Performance optimization

### **📋 Planned**
- 📋 Citation network visualization
- 📋 Export functionality
- 📋 Advanced filtering options
- 📋 Social features enhancement

---

**Paper Trail** represents a comprehensive solution for research paper management, combining intelligent discovery, advanced search capabilities, and personalized recommendations in a modern, accessible web application. The platform is built with scalability, performance, and user experience in mind, providing researchers with powerful tools to organize and discover academic literature. 