# Workflow (Codex CLI, spec-driven)
- Implement exactly one feature spec per run: `codex "Read context/AGENTS.md then implement context/feature-specs/0X-*.md"`.
- Do not invent behaviour not in context files; add open questions to progress-tracker.md.
- Do not edit `src/components/ui/*` (shadcn).
- Never split a spec across two runs without updating progress-tracker.md.
- Before next spec: `npm run build` passes, the spec's "Check when done" list is all true, invariants INV-1..7 hold, progress-tracker updated.
- Commit after each spec: `git commit -m "feat(0X): <name>"`.
