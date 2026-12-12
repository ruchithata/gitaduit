# GitAudit — Universal Repository Intelligence & AI Assistant

**GitAudit** is a full-stack web application that makes any public GitHub repository (`https://github.com/owner/repo` or `owner/repo`)—or batch of repositories—instantly understandable, auditable, and interactive for **everyone**, regardless of technical background.

Whether you are a hackathon judge evaluating submissions, a non-technical founder reviewing product progress, an open-source contributor finding your first PR, a student learning software architecture, or a security/product reviewer, GitAudit adapts its explanations, visual system diagrams, and built-in AI Assistant (**Ask RepoPilot**) to match your exact perspective.

---

## What GitAudit Does

1. **Ingests Real Repository Context:** Fetches live repository metadata, recursive file trees (up to 140 paths), recent commit history (up to 30 commits), dependency manifests (`package.json`, `requirements.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`), `README.md`, and representative entry/core source files.
2. **Adapts to Any Perspective (Universal Lens Selector):**
   - 🌍 **Universal Overview** — balanced plain-English + technical summary for anyone
   - 🏆 **Hackathon Organizer & Judge** — sprint burst velocity, custom code vs. boilerplate signals, judging highlights, and live demo viva questions
   - 🛠️ **Open-Source Contributor** — contribution hotspots, test/CI signals, and first-PR onboarding steps
   - 🎓 **Student & Researcher** — core concepts, design patterns, and guided reading notes
   - 💼 **Founder / Investor / Recruiter** — product maturity, delivery pace, maintainability risks, and business readiness
   - ✏️ **Custom Lens** — type any custom role or goal (e.g., *"Security Reviewer"*, *"Product Manager"*, *"High School Beginner"*)
3. **Visualizes Architecture:** Generates interactive **Mermaid.js** system maps with zoom controls, raw diagram code view, 1-click copy, and a plain-text flow fallback.
4. **Interactive Contextual AI Assistant ("Ask RepoPilot"):** Slide-over multi-turn chat grounded in the active repository's files, README, commits, and your chosen lens, with dynamic starter prompt chips and 1-click message copy.
5. **Batch Compare Leaderboard:** Compare 2–4 repositories side-by-side across Overall Readiness Score, Activity Velocity, Code Originality, and Tech Stack.
6. **Instant Cached Demos & Export:** Includes 3 instant zero-latency demo presets (`hackathon-demo/ai-study-buddy`, `expressjs/express`, `tiangolo/fastapi`) and 1-click **Export Report (.md)** downloads.

---

## Tech Stack

### Frontend
- **React 18** (`react`, `react-dom`)
- **Vite 6** (build tool + local `/api/*` dev middleware)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **lucide-react** (icons)
- **mermaid** v11+ (interactive system architecture diagrams)

### Backend (Vercel Serverless Functions)
- **Node.js ESM Serverless Handlers** (`/api/*`) running seamlessly on Vercel and locally via Vite dev middleware
- **Google Gemini REST API** (`gemini-3.5-flash-lite` with `gemini-2.5-flash` fallback) for structured JSON repository audits and conversational **Ask RepoPilot** responses
- **GitHub Public REST API & Raw Content** (`api.github.com` + `raw.githubusercontent.com`)

---

## Project Structure

```text
gitaduit/
├── api/
│   ├── _lib/
│   │   ├── geminiCore.js        # Gemini prompts, JSON sanitization, model fallback
│   │   ├── githubCore.js        # GitHub REST + README/source/manifest fetching & metrics
│   │   └── http.js              # Request/response helpers for Vercel & local Vite dev
│   ├── analyze.js               # POST /api/analyze — structured repository audit
│   ├── chat.js                  # POST /api/chat — multi-turn Ask RepoPilot assistant
│   ├── github.js                # GET/POST /api/github — repository data proxy
│   └── health.js                # GET /api/health — checks server key availability
├── src/
│   ├── components/
│   │   ├── AiAssistantDrawer.jsx # Slide-over Ask RepoPilot chat UI
│   │   ├── BatchCompareModal.jsx # 2–4 repo side-by-side comparison leaderboard
│   │   └── MermaidChart.jsx      # Interactive Mermaid v11 diagram + text fallback
│   ├── utils/
│   │   ├── analyzer.js           # Audit/chat client + README-aware heuristic fallback
│   │   ├── github.js             # Repo URL parser + /api/github client
│   │   └── presets.js            # Lens definitions + 3 instant cached demo repos
│   ├── App.jsx                   # Main dashboard, Lens selector & API Key modal
│   ├── index.css                 # Tailwind v4 + Carbon/Emerald theme styles
│   └── main.jsx                  # React entry point
├── .env.example                  # Environment variable template
├── .gitignore
├── index.html
├── package.json
├── vercel.json                   # Vercel SPA + /api/* routing rules
└── vite.config.js                # Vite config + local /api/* dev middleware
```

---

## Prerequisites

- **Node.js** `v18+` (tested on `v22.14.0`) and **npm**
- **Git**
- *(Optional, for live AI audits & Ask RepoPilot)* A free **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)
- *(Optional)* A **GitHub Personal Access Token** to raise GitHub API limits from `60` to `5,000` requests/hour

> **Note:** Even without any API keys, the 3 Instant Cached Demos and the README-aware Heuristic Preview work immediately out of the box.

---

## Running Locally on Your System

### 1. Clone the repository

```bash
git clone https://github.com/ruchithata/gitaduit.git
cd gitaduit
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env`:

**macOS / Linux:**
```bash
cp .env.example .env
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

Open `.env` and add your server-side API keys (`.env` is gitignored and never exposed to the browser):

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
GITHUB_TOKEN=your_optional_github_token_here
```

### 4. Start the development server (Frontend + Backend)

```bash
npm run dev
```

Open **http://localhost:5173/** in your browser. Vite automatically serves the React frontend and mounts `/api/health`, `/api/github`, `/api/analyze`, and `/api/chat` locally, reloading `.env` automatically if you update your keys.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite dev server with frontend HMR and local `/api/*` backend middleware |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run preview` | Previews the built `dist/` bundle locally |

---

## Backend API Endpoints

| Method & Path | Purpose |
| :--- | :--- |
| `GET /api/health` | Returns backend runtime status and whether `GEMINI_API_KEY` / `GITHUB_TOKEN` are configured |
| `GET /api/github?repo=owner/repo` | Fetches GitHub metadata, file tree (up to 140 paths), 30 commits, manifests, README, and core source files |
| `POST /api/analyze` | Generates a structured JSON repository audit tailored to the active Lens |
| `POST /api/chat` | Handles multi-turn **Ask RepoPilot** Q&A grounded in the active repository and Lens |

---

## Deploying to Vercel

1. Push your repository to GitHub.
2. Go to [Vercel](https://vercel.com) and click **Add New → Project**, then import `ruchithata/gitaduit`.
3. Keep the default **Vite** settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Under **Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` — your Google Gemini API key (kept private on the server)
   - `GITHUB_TOKEN` *(optional)* — your GitHub Personal Access Token for higher rate limits
5. Click **Deploy**. `vercel.json` automatically routes `/api/*` to the serverless functions and all frontend routes to `/index.html`.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
