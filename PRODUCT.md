# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: championship event staff, venue personnel, and operations teams of the (fictional) Southern Metro Conference, on game day. They are on site, often on a phone or tablet, under time pressure, and need to know what to do, who is responsible, and when, in seconds. (Confirmed by the user, 2026-12-01.)

Secondary (inferred from the README, not confirmed as a design target): people evaluating the project as a portfolio demo.

## Product Purpose

A retrieval assistant that answers operational questions using only the approved SMC documents. Every answer is structured (Primary Guidance Source, Event Operations Guidance, Supporting Sources, Confidence, Open Questions, Key Procedural Language, Event Staff Takeaways) and cites document and section. Success is a staffer getting a correct, cited, actionable answer fast, and an honest "I do not know based on the currently provided SMC documentation." when the documents do not cover it.

## Positioning

Grounded retrieval, not a chatbot: answers come only from the conference's own manuals, carry a confidence rating, and defer to human authority ("Event staff retain final operational authority").

## Operating Context

- Four source documents in `knowledge-base/`: Championship Operations Manual (primary), Weather & Emergency Guide, Credentialing Policies, Fan Experience Standards (secondary), each with three or four `##` sections.
- Streaming responses from `/api/chat` (Next.js route, Anthropic API). The UI parses the fixed section format.
- Quick queries for common situations: lightning protocol, lost credential, weather authority, staff check-in.
- Session-scoped: no accounts, no persistence beyond the browser session.

## Capabilities and Constraints

- Must preserve: free-text query (Enter submits, Shift+Enter new line), quick queries, streaming response with parsed sections, confidence rating, Reset (aborts in-flight request and clears everything), error restore (failed query returns to the field), the leaked-debug-output sanitizer and fallback panel.
- Must not change: `/api/chat`, `lib/`, environment variables, knowledge-base content.
- Confirmed additions (2026-12-01): navigation with a query Workspace, a Sources library to browse the four documents and their sections, and a Session history of queries asked in this browser session.
- Data visualization uses real session data only: queries asked, confidence ratings returned, documents and sections cited, knowledge-base coverage. No synthetic operational metrics.

## Brand Commitments

- Name: Southern Metro Conference (SMC), "Operations Assistant".
- The SMC shield mark (`app/_components/Logo.tsx`): navy field, gold border and rule, "SMC" lettering.
- Navy and gold as the brand colors (inferred from the request to preserve branding; the shield carries them).
- All materials are fictional; the fictional/demo disclosure stays visible.
- "Event staff retain final operational authority."

## Evidence on Hand

- `knowledge-base/*.md` (real project content, fictional conference).
- No real users, testimonials, live event data, or metrics exist; none may be invented.

## Product Principles

1. Answer first: the action, owner, and timing are readable at a glance on a phone.
2. Show the source: every answer is traceable to a document and section.
3. Honest uncertainty is a feature: low confidence and missing guidance are surfaced, never hidden.
4. Humans decide: the tool supports staff, it does not replace their authority.

## Accessibility & Inclusion

Used outdoors and under pressure: legible at arm's length, high contrast, large touch targets, keyboard operable. No specific standard was named; WCAG 2.2 AA is the working floor.
