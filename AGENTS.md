# Workspace Agent Guidelines

## Automatic Frontend, UI & UX Skill Pipeline

Whenever a user request involves designing, building, redesigning, styling, refining, animating, auditing, or reviewing any frontend, web UI, or UX work (including `src/web/public/`, `index.html`, `styles.css`, `app.js`, `i18n.js`, or any new web views/components), **automatically** apply the three workspace skills below in order—do not wait for the user to mention them by name.

**Do NOT trigger this pipeline** for pure backend work, Discord bot commands/events, database schemas/migrations, or other non-UI tasks.

### 1. Stage 1 — `frontend-design` (Định hướng / Aesthetic Direction)
- Read [.agents/skills/frontend-design/SKILL.md](.agents/skills/frontend-design/SKILL.md).
- Establish intentional aesthetic direction, visual identity, typography, palette, and layout structure grounded in the product's subject matter while avoiding generic AI defaults.
- For small, targeted refinements to an existing screen, preserve the incumbent visual direction and proceed to Stage 2.

### 2. Stage 2 — `impeccable` (Tinh chỉnh chi tiết / Detail Refinement)
- Read [.agents/skills/impeccable/SKILL.md](.agents/skills/impeccable/SKILL.md).
- Match the surface mode (`Operate` for the Wynn web dashboard in `src/web/public/`, `Persuade` for landing/marketing pages, `Read` for documentation, `Experience` for showcases).
- Load the relevant playbook from `.agents/skills/impeccable/reference/` (e.g., `new-work.md`, `polish.md`, `layout.md`, `typeset.md`, `colorize.md`, `animate.md`, `harden.md`, `audit.md`, `critique.md`) and read [.agents/skills/impeccable/reference/craft-floor.md](.agents/skills/impeccable/reference/craft-floor.md) immediately before making any UI edits.

### 3. Stage 3 — `web-design-guidelines` (Review hiệu năng & UX / Performance & UX Review)
- After implementing or modifying UI code, read [.agents/skills/web-design-guidelines/SKILL.md](.agents/skills/web-design-guidelines/SKILL.md) and [.agents/skills/web-design-guidelines/references/command.md](.agents/skills/web-design-guidelines/references/command.md).
- Audit every created or modified UI file against the guidelines (accessibility, semantic HTML, keyboard navigation & focus states, forms, typography, responsive layout & overflow, `prefers-reduced-motion`, and rendering performance) and fix any findings before completing the task.

### Coordination & Priority Rules
- The user's explicit brief and constraints always take priority over skill defaults.
- Preserve existing design identity and copy during targeted refinements; replace cohesively only when building a new surface or performing an explicit redesign.
- In the final response, concisely summarize the aesthetic direction, key detail refinements, and UX/performance checks applied.
