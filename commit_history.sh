#!/bin/bash
cd /Users/ankitsingh/Desktop/groweasy

# Setup git author (just in case it's not configured globally on this machine, though usually it is)
# git config user.email "ankitsingh@example.com"
# git config user.name "Ankit Singh"

# 1. Base config
git add package.json package-lock.json .gitignore tsconfig.json next.config.ts postcss.config.mjs eslint.config.mjs public/
git commit -m "init: Setup Next.js 15 App Router boilerplate"

# 2. Shadcn
git add components.json
git commit -m "chore: Initialize shadcn ui configuration"

# 3. Lib & Layout
git add lib/utils.ts app/layout.tsx app/globals.css
git commit -m "feat: Setup global styles and root layout"

# 4. Theme & Page base
git add components/theme-toggle.tsx app/page.tsx
git commit -m "feat: Add theme toggle and base landing page"

# 5. Types
git add lib/types.ts
git commit -m "chore: Define strict CRM mapping types"

# 6. Upload Component
git add components/csv-importer/upload-step.tsx
git commit -m "feat: Build drag-and-drop CSV upload component"

# 7. Preview Component
git add components/csv-importer/preview-step.tsx
git commit -m "feat: Add CSV preview table with papaparse"

# 8. Processing Component
git add components/csv-importer/processing-step.tsx
git commit -m "feat: Implement AI processing loading state"

# 9. Results Component
git add components/csv-importer/results-step.tsx
git commit -m "feat: Build results dashboard for successfully imported and skipped records"

# 10. Importer Index
git add components/csv-importer/index.tsx
git commit -m "feat: Wire up the multi-step CSV importer flow"

# 11. Backend Route
git add app/api/upload-stream/route.ts
git commit -m "feat: Implement streaming backend route for Groq LLM extraction"

# 12. README & Docs
git add README.md AGENTS.md CLAUDE.md
git commit -m "docs: Document complete architecture and AI pre-filtering pipeline"

# 13. Any remaining files (e.g. ui components)
git add .
git commit -m "fix: Final UI polish and minor visual tweaks"

echo "Done committing!"
