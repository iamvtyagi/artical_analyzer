# Article Writer & Summarizer

Article Writer & Summarizer is a production-ready, full-stack Next.js web application designed to write, search, manage, and summarize articles using AI. It incorporates a rich stack featuring MongoDB, Elasticsearch, Redis caching, and Google Gemini API.

---

## Technical Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide icons, React Hook Form, Axios.
- **Backend**: Next.js Route Handlers (API Routes), TypeScript.
- **Database**: MongoDB (via Mongoose ODM).
- **Search Engine**: Elasticsearch.
- **Caching Layer**: Redis (for caching generated article summaries with a 24h TTL).
- **AI Integration**: Google Gemini API (`gemini-2.5-flash` model).
- **DevOps**: Docker, Docker Compose.

---

## Folder Structure

```
cloudshop_project/
├── docker-compose.yml         # Container orchestrator
└── artical/
    ├── Dockerfile             # Multi-stage Next.js Dockerfile
    ├── tsconfig.json          # TypeScript config
    ├── next.config.mjs        # Next.js configurations
    ├── package.json           # Node script mappings & dependencies
    ├── src/
    │   ├── app/               # Next.js App Router folders & APIs
    │   │   ├── api/           # API Endpoint Route Handlers
    │   │   │   ├── admin/     # Admin-only dashboard endpoints
    │   │   │   ├── articles/  # CRUD & summarize endpoints
    │   │   │   ├── auth/      # Register & login endpoints
    │   │   │   └── search/    # Elasticsearch query router
    │   │   ├── layout.tsx     # Base layout wrapping providers
    │   │   └── page.tsx       # Landing Page hero visual
    │   ├── components/        # Shared Navbar, AuthProvider, Toast alert
    │   ├── lib/               # Mongoose, Redis, Elastic & Gemini helpers
    │   ├── models/            # Database User & Article models
    │   ├── scripts/           # Bulk sync script (syncElastic.ts)
    │   └── utils/             # Authentication guards
```

---

## Local Setup & Run Instructions

### Option 1: Running with Docker Compose (Recommended)

1. Make sure you have **Docker** and **Docker Compose** installed on your host.
2. In the root directory, create a `.env` file or adjust `docker-compose.yml` environment variables.
3. Start the stack:
   ```bash
   docker-compose up --build
   ```
4. Access the web app at `http://localhost:3000`.

### Option 2: Running Services Manually

1. Install MongoDB, Redis, and Elasticsearch on your local machine and ensure they are running.
2. Navigate to the `artical` directory:
   ```bash
   cd artical
   ```
3. Copy the template configuration file:
   ```bash
   cp .env.example .env
   ```
4. Edit the `.env` file and supply your **GEMINI_API_KEY** and update DB paths.
5. Install packages and run in developer mode:
   ```bash
   npm install
   # Run compiler check
   npx tsc --noEmit
   # Launch server
   npm run dev
   ```

---

## Elasticsearch Bulk Sync Script

To synchronize MongoDB articles database into Elasticsearch index `articles` using idempotent, re-runnable bulk operations:

```bash
# In the artical directory
npm run sync-elastic
```

---

## API Endpoints List

### Authentication
- `POST /api/auth/register` - Register a new user account.
- `POST /api/auth/login` - Verify credentials and return signed JWT.

### Articles
- `POST /api/articles` - Write article in MongoDB and index in Elasticsearch.
- `GET /api/articles` - Retrieve articles belonging to authenticated user.
- `GET /api/articles/:id` - Fetch single article details.
- `PUT /api/articles/:id` - Update article contents, update search engine, and clear Redis summary cache.
- `DELETE /api/articles/:id` - Soft-delete article (updates `isDeleted: true` flag in MongoDB and Elasticsearch).

### Summarizer
- `POST /api/articles/:id/summarize` - Summarize article contents in <150 words using Gemini AI (looks up Redis first, stores in cache with 24h TTL on miss).

### Search
- `GET /api/search?q=keyword` - Query Elasticsearch index using a multi-match query with search result term highlights.

### Admin Dashboard (Console only)
- `GET /api/admin/users` - List all registered accounts.
- `GET /api/admin/articles` - Filter all articles by Author ID select lists and Title search strings.
