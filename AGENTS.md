<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Publishing preferences

- Push completed project changes to the existing GitHub remote after committing them.
- Deploy to Netlify only when the user explicitly asks; collect changes for a single deployment.

## Project Rules & Engineering Standards

### 1. Workflow
- For any new feature or complex logic, follow: Spec & Plan -> Build -> Test -> Review.
- Do not skip tests when adding logic.

### 2. Minimal & Clean Code
- Always search and reuse existing components/utilities in the project before writing new code.
- Keep code concise (avoid over-engineering and unnecessary abstractions).

### 3. Security Guidance
- After editing code, check for XSS, unvalidated inputs, exposed API keys, and unsafe queries.
- Fix any security risks before finishing.

### 4. Frontend Design Standards
- Avoid generic AI templates (no default purple gradients, no excessive emojis in headings).
- Maintain a clean, cohesive visual hierarchy with consistent typography, spacing, and RateIO's custom CSS & Cinema Gold design system (both Obsidian Dark and Warm Light Mode).
