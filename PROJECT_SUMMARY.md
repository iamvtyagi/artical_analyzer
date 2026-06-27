# Project Summary: Article Writer & Summarizer

This document provides a comprehensive overview of the architecture, data flows, database schemas, authentication systems, caching strategies, and search mechanisms implemented in the **Article Writer & Summarizer** project.

---

## 🏗️ Architecture & Data Flow

The project is built as a Next.js 15+ full-stack web application. It integrates multiple databases and external APIs to achieve low-latency searching, cheap/cached AI generations, and secure JWT-based role authorization.

### System Diagram

```mermaid
graph TD
    Client[Next.js Client Frontend] <--> API[Next.js Route Handlers / Backend]
    
    API <--> MongoDB[(MongoDB Atlas)]
    API <--> Redis[(Redis Cache)]
    API <--> ES[(Elasticsearch)]
    API <--> Gemini[Google Gemini API]

    subgraph Authentication & Auth Guards
        API --> Auth[JWT & bcryptjs Verification]
    end

    subgraph Cron / Manual Scripts
        SyncScript[syncElastic.ts Script] --> MongoDB
        SyncScript --> ES
    end
```

---

## 🗄️ Database & Schemas (MongoDB via Mongoose)

MongoDB acts as the primary source of truth for both users and articles. The connection is pooled in [mongodb.ts](file:///c:/Users/vansh/Desktop/cloudshop_project/artical/src/lib/mongodb.ts) using a global connection cache to prevent connection exhaustion during Next.js Hot Module Reloads (HMR) or high serverless API usage.

### 1. User Model (`User.ts`)
*   **Path**: [User.ts](file:///c:/Users/vansh/Desktop/cloudshop_project/artical/src/models/User.ts)
*   **Fields**:
    *   `name` (String, required): User's display name.
    *   `email` (String, required, unique, lowercase, trimmed): Primary login identifier.
    *   `password` (String, required): Bcrypt-hashed password.
    *   `role` (String, enum: `["User", "Admin"]`, default: `"User"`): Determines access privileges.
    *   `timestamps` (automatic `createdAt`, `updatedAt`).

### 2. Article Model (`Article.ts`)
*   **Path**: [Article.ts](file:///c:/Users/vansh/Desktop/cloudshop_project/artical/src/models/Article.ts)
*   **Fields**:
    *   `title` (String, required): Title of the article.
    *   `content` (String, required): Body content of the article.
    *   `authorId` (ObjectId, ref: `"User"`, required): The user who wrote the article.
    *   `isDeleted` (Boolean, default: `false`): Used for **soft deleting** articles.
    *   `timestamps` (automatic `createdAt`, `updatedAt`).

---

## 🔐 Authentication & Authorization Flow

The application implements standard Stateless JSON Web Token (JWT) authentication combined with custom guard layers.

### Flow Chart
1.  **Registration (`POST /api/auth/register`)**:
    *   Normalized email is checked for existing accounts.
    *   Password is secure-hashed with `bcryptjs` (10 salt rounds).
    *   Role defaults to `"User"`.
2.  **Login (`POST /api/auth/login`)**:
    *   Validates user credentials against hashed database passwords.
    *   Generates a signed JWT token containing `{ userId, role }` with a **7-day expiration duration**.
3.  **Authentication Guards (`src/utils/auth.ts`)**:
    *   `authGuard(req)`: Extracts the `Bearer <token>` from the HTTP Request `Authorization` header. If missing, invalid, or expired, immediately interrupts execution and returns `401 Unauthorized`.
    *   `adminGuard(req)`: Checks if the user is authenticated and if their token payload contains `role: "Admin"`. If not, returns `403 Forbidden`.

---

## 🤖 AI Summarization Engine & Redis Caching

The application integrates with the **Google Gemini API** (`gemini-2.5-flash-lite` model) to create high-quality, 150-word summaries of articles. To keep operational costs low and bypass rate limits, a caching layer is implemented using **Redis**.

### Caching logic for Summarization (`POST /api/articles/[id]/summarize`)

```mermaid
sequenceDiagram
    participant User as Next.js Client
    participant Server as Route Handler
    participant Redis as Redis Cache
    participant DB as MongoDB
    participant AI as Gemini API

    User->>Server: Request Summary (id)
    Server->>Redis: GET summary:id
    alt Cache Hit
        Redis-->>Server: Cached text summary
        Server-->>User: Returns summary (source: "cache")
    else Cache Miss
        Redis-->>Server: Null / Key Not Found
        Server->>DB: Fetch article content
        DB-->>Server: Article payload
        Server->>AI: generateContent(content)
        AI-->>Server: Generated summary string
        Server->>Redis: SETEX summary:id (TTL: 24h)
        Server-->>User: Returns summary (source: "api")
    end
```

### Cache Invalidation Rules
To guarantee that user summaries reflect the most recent text, the cache is automatically invalidated on:
*   **Article Edits (`PUT /api/articles/[id]`)**: Calls `invalidateCachedSummary(id)` which issues a Redis `DEL` operation.
*   **Article Deletions (`DELETE /api/articles/[id]`)**: Deletes the cached summary to prevent orphaned references.

### Gemini API Key Fallback
If `GEMINI_API_KEY` is not present in `.env`, the system degrades gracefully by returning a marked `[Mock AI Summary]` instead of failing, which makes local environment setups and manual tests highly resilient.

---

## 🔍 Elasticsearch Integration & Syncer

The app uses **Elasticsearch** (v8) as a high-performance full-text search backend to quickly search through titles and article content.

### Index Configuration
The `articles` index is created automatically on setup with the following property mappings:
*   `id`: `keyword` (MongoDB string ID)
*   `title`: `text` (analyzed for full-text search)
*   `content`: `text` (analyzed for full-text search)
*   `authorId`: `keyword`
*   `isDeleted`: `boolean` (critical for filtering search lists)

### Search Syntax & Highlighting (`GET /api/search?q=<keyword>`)
*   Executes a `multi_match` query against the `title` and `content` fields.
*   Filters search results to enforce `{ term: { isDeleted: false } }`, ensuring soft-deleted articles never show up.
*   Uses Elasticsearch's `highlight` feature to wrap matched search queries in custom HTML tags:
    `<mark class="bg-yellow-200 dark:bg-yellow-800/40 ...">` and `</mark>`.
*   These highlighted snippets are displayed directly on the Search Result cards in the UI.

### Synchronization (`syncElastic.ts`)
*   **File**: [syncElastic.ts](file:///c:/Users/vansh/Desktop/cloudshop_project/artical/src/scripts/syncElastic.ts)
*   **Purpose**: Bulk transfers all articles from MongoDB to Elasticsearch.
*   **Usage**: Run `npm run sync-elastic` inside the `artical` directory.
*   **Mechanism**: Uses the high-performance Elasticsearch bulk payload API (`client.bulk()`) mapping fields to prevent sequential API call delays.

---

## 👑 How to Elevate a User to Admin

By default, all registered users are created with the role `"User"`. To gain access to the restricted Admin interfaces (like the User Directory and Global Article Index), a user must be manually elevated in MongoDB.

### Method 1: Using MongoDB Compass (GUI)
1.  Connect to your MongoDB database using your `MONGODB_URI` connection string.
2.  Navigate to the `article_writer` database (or database configured in `.env`).
3.  Click the `users` collection.
4.  Locate the user you wish to elevate by their email.
5.  Double-click the `role` field value, change it from `"User"` to `"Admin"`, and click **Update** (green check/button).

### Method 2: Using Mongo Shell (`mongosh`)
Connect to your database terminal and run:
```javascript
use article_writer; // Swap with your actual database name if different
db.users.updateOne(
  { email: "user@example.com" }, // Email of target user
  { $set: { role: "Admin" } }
);
```

### Method 3: Verification
Once elevated, verify the user's JWT payload has updated. Log in again with the elevated account, copy the new token returned by the api, and check the decoded payload. It should look like this:
```json
{
  "userId": "664b4c...",
  "role": "Admin",
  "iat": 1718000000,
  "exp": 1718604800
}
```

---

## ⚙️ Environment Variables Summary

Ensure the following keys are correctly configured in your `artical/.env` file:

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://localhost:27017/article_writer` |
| `JWT_SECRET` | Secret key used to sign Auth tokens | `super_secret_jwt_key_1234567890` |
| `REDIS_URL` | Connection URL for Redis instances | `redis://localhost:6379` |
| `ELASTICSEARCH_NODE` | Node API connection for Elasticsearch | `http://localhost:9200` |
| `ELASTICSEARCH_USERNAME` | Username for Elastic node (if active) | `elastic` |
| `ELASTICSEARCH_PASSWORD` | Password for Elastic node (if active) | `password_here` |
| `GEMINI_API_KEY` | Google Generative AI API Token | `AIzaSy...` |
| `NEXT_PUBLIC_APP_URL` | Frontend URL for route resolution | `http://localhost:3000` |
