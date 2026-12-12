# GitAudit — Universal Repository Intelligence & AI Assistant

**GitAudit** is a web application that makes any public GitHub repository (`https://github.com/owner/repo` or `owner/repo`)—or batch of repositories—instantly understandable, auditable, and interactive for **everyone**, regardless of technical background.

Whether you are a hackathon judge evaluating submissions, a non-technical founder reviewing product progress, an open-source contributor finding your first PR, a student learning software architecture, or a security/product reviewer, GitAudit adapts its explanations, visual system diagrams, and built-in AI Assistant (**Ask RepoPilot**) to match your exact perspective.

#### **Live App:** https://gitaduit.vercel.app/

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
5. **Unlimited Batch Compare Leaderboard:** Compare as many repositories as you need side-by-side (via unlimited input slots or Bulk Paste) across Overall Readiness Score, Activity Velocity, Code Originality, and Tech Stack.
6. **Instant Cached Demos & Export:** Includes 3 instant zero-latency demo presets (`hackathon-demo/ai-study-buddy`, `expressjs/express`, `tiangolo/fastapi`) and 1-click **Export Report (.md)** downloads.

---

## Tech Stack

- **React 18** (`react`, `react-dom`)
- **Vite 6** (build tool & dev server)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **lucide-react** (icons)
- **mermaid** v11+ (interactive system architecture diagrams)
- **GitHub Public REST API & Raw Content** (`api.github.com` + `raw.githubusercontent.com`)
- **Google Gemini REST API** (`gemini-3.5-flash-lite` with `gemini-2.5-flash` fallback) for structured JSON repository audits and conversational **Ask RepoPilot** Q&A

---

## Project Structure

```text
gitaduit/
├── src/
│   ├── components/
│   │   ├── AiAssistantDrawer.jsx # Slide-over Ask RepoPilot chat UI
│   │   ├── BatchCompareModal.jsx # Unlimited multi-repo comparison leaderboard & bulk paste
│   │   └── MermaidChart.jsx      # Interactive Mermaid v11 diagram + text fallback
│   ├── utils/
│   │   ├── analyzer.js           # Audit/chat engine + README-aware heuristic fallback
│   │   ├── github.js             # Repo URL parser + GitHub REST/README/code fetcher
│   │   └── presets.js            # Lens definitions + 3 instant cached demo repos
│   ├── App.jsx                   # Main dashboard, Lens selector & API Key modal
│   ├── index.css                 # Tailwind v4 + Carbon/Emerald theme styles
│   └── main.jsx                  # React entry point
├── .env.example                  # Environment variable template
├── .gitignore
├── index.html
├── package.json
├── vercel.json                   # Vercel SPA routing rules
└── vite.config.js                # Vite config
```

---

## Prerequisites

- **Node.js** `v18+` (tested on `v22.14.0`) and **npm**
- **Git**
- *(Optional, for live AI audits & Ask RepoPilot)* A free **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)
- *(Optional)* A **GitHub Personal Access Token** to raise GitHub API limits from `60` to `5,000` requests/hour

> **Note:** Even without any API keys, the 3 Instant Cached Demos and the README-aware Heuristic Preview work immediately out of the box. You can also enter a Gemini API key or GitHub token directly inside the in-app **API Key** modal.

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

### 3. Configure environment variables (Optional)

Copy `.env.example` to `.env`:

**macOS / Linux:**
```bash
cp .env.example .env
```

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

Or simply open the app and click **API Key** in the top navigation bar to paste your Gemini API key at runtime (stored only in your browser's `localStorage`).

### 4. Start the development server

```bash
npm run dev
```

Open **http://localhost:5173/** in your browser.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server with hot module replacement |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run preview` | Previews the built `dist/` bundle locally |

---

## Live Deployment & Deploying to Vercel

- **Live App:** https://gitaduit.vercel.app/

To deploy your own instance on Vercel:

1. Push your repository to GitHub.
2. Go to [Vercel](https://vercel.com) and click **Add New → Project**, then import `ruchithata/gitaduit`.
3. Keep the default **Vite** settings:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**. `vercel.json` is pre-configured for SPA routing.

---

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
