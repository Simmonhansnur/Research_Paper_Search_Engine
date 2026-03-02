<div align="center">

# 🔬 Research Paper Search Engine (TF-IDF Backend)

**A production-oriented backend search engine for academic research papers, built from scratch using inverted indexing, field-weighted TF-IDF ranking, and a layered backend architecture.**

[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![arXiv](https://img.shields.io/badge/Dataset-arXiv_API-B31B1B?style=flat-square)](https://arxiv.org)
[![Winston](https://img.shields.io/badge/Logging-Winston-231F20?style=flat-square)](https://github.com/winstonjs/winston)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)

</div>

---

## 📌 Overview

This project fetches real research metadata from the **arXiv API** and builds a custom search engine that supports TF-IDF ranking, pagination, in-memory caching, rate limiting, and structured logging — following clean architecture and backend engineering best practices.

The goal of this project was to move beyond CRUD-based backend applications and implement a search engine core from first principles, focusing on algorithmic correctness, performance optimization, and production-aligned API design.

Unlike typical CRUD projects, this focuses on:

- Algorithmic search implementation
- Performance optimization
- Observability
- API protection
- Layered architecture design

---

## 🏗 Architecture

```
Client
  ↓
Express API (Node.js)
  ↓
Rate Limiter
  ↓
Service Layer
  ↓
In-Memory Cache (TTL)
  ↓
TF-IDF Search Engine
  ↓
Inverted Index (Built at Startup)
  ↓
Real arXiv Dataset (1,000 Papers)
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js v18+ |
| Framework | Express.js |
| Search Engine | Custom Inverted Index + TF-IDF |
| Logging | Winston |
| Rate Limiting | express-rate-limit |
| Data Ingestion | node-fetch + xml2js (arXiv API) |

---

## 📁 Project Structure

```
├── logs/
├── scripts/
│   └── fetchArxiv.js
├── src/
│   ├── data/
│   │   ├── papers.json
│   │   └── papers.js
│   ├── engine/
│   │   ├── indexer.js
│   │   └── search.js
│   ├── middleware/
│   │   └── rateLimiter.js
│   ├── routes/
│   │   └── search.routes.js
│   ├── services/
│   │   └── search.service.js
│   ├── utils/
│   │   ├── cache.js
│   │   ├── logger.js
│   │   ├── tokenizer.js
│   │   └── stopwords.js
│   └── server.js
├── app.log
├── package.json
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+

### Installation

**1. Clone the repository**
```bash
git clone Research_Paper_Search_Engine.git
cd Research_Paper_Search_Engine
```

**2. Install dependencies**
```bash
npm install
```

**3. Start the development server**
```bash
npm run dev
```

You should see:
```
Indexing: ~600ms
Server running on port 3000
```

---

### Optional: Regenerate Dataset from arXiv

The repository already includes a 1,000-paper dataset for immediate execution. To regenerate the dataset from the arXiv API:

```bash
node scripts/fetchArxiv.js
```

This will fetch 1,000 research papers from arXiv, parse the XML response, and save the cleaned dataset to `src/data/papers.json`.

---

## 📡 API Reference

### 🔍 Search

```
GET /search?q=neural&page=1&limit=5
```

**Query Parameters**

| Parameter | Description |
|---|---|
| `q` | Search query *(required)* |
| `page` | Page number *(default: 1)* |
| `limit` | Results per page *(default: 10, max: 50)* |

**Example Response**

```json
{
  "page": 1,
  "limit": 5,
  "totalResults": 32,
  "totalPages": 7,
  "durationMs": 6,
  "results": [
    {
      "paper": { "..." : "..." },
      "score": 5.482
    }
  ]
}
```

---

## 🔎 Search Engine Design

### Inverted Index

Rather than scanning all documents per query, an inverted index maps each token directly to the documents containing it:

```
Word → { docId: frequency, ... }

neural → { 4: 5, 17: 3, 92: 2 }
```

This enables **O(1) token lookup** at query time, reducing overall query complexity from O(N) document scanning to near O(k log n), where k is the number of matched documents.

### TF-IDF Ranking

Relevance scoring uses TF-IDF with field weighting:

```
Score = Σ ( TF × IDF )

IDF = log( TotalDocs / DocsContainingTerm )
```

| Field | Weight |
|---|---|
| Title | 3× |
| Abstract | 1× |

This ensures rare terms rank higher and title matches are always prioritized over abstract matches.

---

## ⚡ Caching Strategy

Implemented using **in-memory cache with TTL (5 minutes)**.

**Cache key format:**
```
{query}_{page}_{limit}
```

**Flow:**
```
Request
  ↓
Cache HIT  → Return cached response ⚡
Cache MISS → Compute TF-IDF → Store in Cache → Return response
```

This reduces repeated ranking cost, CPU usage, and response latency on duplicate queries.

---

## 🛡 Rate Limiting

Implemented via `express-rate-limit`:

- **100 requests** per IP per **15 minutes**
- Protects search computation from abuse

**Rate limit response:**
```json
{
  "error": "Too many requests. Please try again later."
}
```

---

## 📋 Logging & Observability

**Winston — Structured Application Logging**

Captures search queries, pagination metadata, cache hits, query duration, and errors. Logs are written to both the console and `app.log`.

**Example log entry:**
```json
{
  "query": "neural",
  "page": 1,
  "limit": 5,
  "totalResults": 32,
  "durationMs": 7
}
```

---

## 🧠 Performance Design

The system operates in two distinct phases:

**Phase 1 — Indexing (Startup)**

Builds the full inverted index from the dataset at server startup. Takes ~600–750ms for 1,000 papers and runs only once.

**Phase 2 — Query (Per Request)**

Token lookup → TF-IDF scoring → Sorting → Pagination. Typically completes in **under 10ms**.

---

## ⚖ Design Trade-offs

| Decision | Rationale |
|---|---|
| In-memory inverted index | Maximizes query speed and eliminates network overhead for single-instance deployments |
| JSON-based dataset | Keeps focus on search algorithm implementation rather than data persistence complexity |
| In-memory cache over Redis | Sufficient for single-instance deployment; Redis is a clear scaling path |
| Index rebuilt at startup | Guarantees deterministic, consistent state — no cache warming or sync issues |

These trade-offs are intentional. Each represents a deliberate choice to prioritize algorithmic clarity and performance for the current deployment scope, with well-defined upgrade paths for production scaling.

---

## 🏛 Architecture Principles

- Separation of concerns
- Service-layer abstraction
- Clean module boundaries
- Stateless HTTP design
- Rate-limited API surface
- Cache-aside caching pattern
- Structured observability

---

## 📈 Roadmap

- [ ] Snippet highlighting
- [ ] Redis-based distributed caching
- [ ] PostgreSQL-backed dataset persistence
- [ ] Horizontal scaling support
- [ ] Full-text search benchmarking

---

## 📜 License

Distributed under the MIT License. See [`LICENSE`](./LICENSE) for more information.

---

## 👨‍💻 Author

**Vishwa Hansnur** — Backend Developer focused on scalable systems and algorithm-driven API design.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)]([https://linkedin.com](https://www.linkedin.com/in/vishwa-hansnur-649a1324b/))
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Simmonhansnur)
