# SMC Operations Assistant | AI-Powered Sports Operations

**Artificial Intelligence | Sports Operations | Knowledge Management | Business Efficiency**

## Project Overview

The SMC Operations Assistant is an AI-powered knowledge retrieval application developed as a portfolio demonstration for a fictional sports conference.

The project demonstrates how conversational AI can help sports organizations quickly access operational information, locate policies and procedures, and improve everyday workflows.

## The Business Challenge

Sports organizations manage extensive operational information across departments, events, and administrative functions. Finding accurate guidance can require searching multiple documents or contacting colleagues, creating delays when staff need information quickly.

## The Solution

The SMC Operations Assistant provides a conversational interface that allows users to ask questions in everyday language and receive answers grounded in organizational documentation.

The application demonstrates:

- **AI-Powered Information Retrieval:** Find relevant operational guidance using natural-language questions.
- **Source-Based Responses:** Identify the supporting documents and sections for each answer.
- **Responsible AI:** Acknowledge when information is unavailable rather than inventing policies.
- **Operational Efficiency:** Simplify access to procedures and organizational knowledge.
- **Decision Support:** Help staff locate reliable information while retaining human oversight.

## Business & Technology Focus

**Industry:** Sports, Entertainment & Business Operations

**Technology:** Next.js, TypeScript, Tailwind CSS, Anthropic Claude API

**Disciplines:** Artificial Intelligence, Knowledge Management, Business Operations, Digital Transformation

**Project Lead:** Alto Gary, MBA

**Professional Portfolio:** [altogary.com](https://altogary.com)

---

## Technical Documentation

A lightweight retrieval-style chat assistant for the **fictional** Southern Metro Conference (SMC). Built as a portfolio demo using Next.js (App Router) + the Anthropic Claude API.


## What it does

- Answers operational questions grounded **only** in the uploaded SMC documents (`knowledge-base/*.md`).
- Streams responses in the structured operational format defined in the system prompt (Primary Guidance Source → Event Operations Guidance → Supporting Sources → Confidence → Key Procedural Language → Event Staff Takeaways).
- Cites the source document and section for every answer.
- Returns `"I do not know based on the currently provided SMC documentation."` when guidance is missing rather than inventing policy.

## Stack

- **Next.js 15** (App Router, Node runtime)
- **TypeScript + Tailwind CSS**
- **Anthropic Claude API** via `@anthropic-ai/sdk`
  - Model: `claude-opus-4-7`
  - System prompt + knowledge base sent as a single cached system block (prompt caching, `cache_control: { type: "ephemeral" }`)
  - Streamed responses

## Local development

```bash
cd ~/projects/smc-operations-assistant
cp .env.local.example .env.local       # add your Anthropic API key
npm install
npm run dev                            # http://localhost:3000
```

Required env var:

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (`sk-ant-...`) |

## Updating the knowledge base

The corpus lives at `knowledge-base/*.md`. Each file is included verbatim in the system prompt at request time. To add or update a document:

1. Drop a `.md` file in `knowledge-base/` — the first `# Heading` line becomes the document title used in citations.
2. Redeploy (or restart `npm run dev`). The KB is cached in-process, so a server restart picks up changes.

For best caching behavior, avoid editing the KB on every request — Anthropic's prompt cache invalidates whenever the cached prefix bytes change.

## Deploying to Vercel

The project is already wired for Vercel — no `vercel.json` needed. Build settings, runtime, and file tracing are configured in `next.config.mjs`.

### Dashboard import (recommended)

1. Go to <https://vercel.com/new> and sign in.
2. Click **Import Git Repository** → pick `altov-shade/smc-operations-assistant`. Vercel auto-detects:
   - Framework: **Next.js**
   - Build command: `next build`
   - Output directory: `.next`
   - Install command: `npm install`
   Leave all of these on their defaults.
3. Expand **Environment Variables** and add:
   | Name | Value | Environments |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | `sk-ant-...` (your real key) | Production, Preview, Development |
4. Click **Deploy**. First build takes ~1–2 minutes.
5. Once deployed, open the URL and ask a question — if the chat responds with cited sections, everything is wired up.

### What's already configured for you

- **Node 20+** pinned in `package.json` `engines` (Vercel auto-selects a matching runtime).
- **KB markdown files are traced** into the `/api/chat` serverless function via `outputFileTracingIncludes` in `next.config.mjs` — `fs.readFileSync` works in production without any extra config.
- **Streamed responses** use the standard Node runtime (`app/api/chat/route.ts` sets `runtime = "nodejs"`). This works on Vercel's default serverless functions; no Edge runtime opt-in required.
- **`.env.local` is gitignored** — your API key is never committed.

### After the first deploy

- **Rotate the API key**: anytime you regenerate the Anthropic key, update it under **Project → Settings → Environment Variables**, then redeploy (Settings → Deployments → Redeploy).
- **Custom domain**: Project → Settings → Domains.
- **Logs**: Project → Logs (real-time function logs, useful for debugging 401s from Anthropic).

### Troubleshooting

| Symptom | Likely cause |
|---|---|
| `ANTHROPIC_API_KEY is not configured` | Env var missing in Vercel project; set it and redeploy |
| `ENOENT: knowledge-base/...md` | `outputFileTracingIncludes` was removed from `next.config.mjs` — restore it |
| Chat starts streaming then stops | Anthropic key may be expired or rate-limited; check Vercel logs |

## Embedding as a dashboard card

The app is a single page at `/`. To link it from another dashboard, add a card that links to the deployed URL — e.g.

```html
<a href="https://your-smc-app.vercel.app" class="card">
  <h3>SMC Operations Assistant</h3>
  <p>Retrieval assistant over Southern Metro Conference operational documents.</p>
</a>
```

## Project layout

```
app/
  api/chat/route.ts      Streaming chat endpoint (Anthropic SDK)
  layout.tsx             Root layout, Barlow / Barlow Condensed fonts
  page.tsx               Reads the manuals at build time, renders the app
  globals.css            Tailwind, focus, selection, motion
  _components/           Workspace, Sources and Session views (OpsApp.tsx is the shell)
  _lib/                  Zone model, response parsing, build-time manual reader
lib/
  system-prompt.ts       SMC system instructions
  knowledge-base.ts      Loads + composes knowledge-base/*.md into one block
knowledge-base/          Authoritative SMC operational docs (markdown)
```

## Interface

The UI follows the **Credential Zones** design: each manual is an access zone (OPS, WX, CRD, FAN), and every answer shows which zones it drew on, its confidence, and clickable citations into the Sources library. The design system is recorded in `DESIGN.md`; product context is in `PRODUCT.md`.

- **Workspace**: query bar, common situations, newest answer first, actions before sources.
- **Sources**: the four manuals and their sections, with per-section citation counts for the session.
- **Session**: manuals cited, confidence mix, section coverage and a query log, built only from this browser session.

## Release checklist: live API verification

The redesign was verified locally with a browser-side mock of `/api/chat`, because the local preview had no access to the API key. Before merging or publishing, verify on a Vercel **Preview** deployment of the branch (Preview holds `ANTHROPIC_API_KEY`; Development currently does not):

1. Each common query and one free-text question returns a streamed answer.
2. The access row scans while retrieving and fills the zones the answer cites.
3. Confidence stamps match the `CONFIDENCE:` value in the response.
4. Every citation opens the matching section in Sources.
5. Session charts and the query log match the answers given.
6. An out-of-scope question returns the "I do not know based on the currently provided SMC documentation." response.

## Notes

- The system prompt + KB block are sent on every request but **prompt caching** means subsequent calls within ~5 minutes pay ~10% of the input cost for that prefix.
- The assistant streams plaintext; the client parses the structured section labels (`PRIMARY GUIDANCE SOURCE:`, etc.) and renders them as scannable sections.
- Event staff retain final operational authority — the assistant is a retrieval aid, not a decision-maker.
