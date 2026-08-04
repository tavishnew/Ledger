# future.md — Pennywise build guidelines

Read this before adding anything new. Following it keeps the app feeling like one product.

## 1. Design language: "Sunny Ledger"

Warm, playful, high-contrast fintech. Cream paper, coral accents, chunky display type,
rounded 3xl cards, soft shadows, tasteful motion. Never generic AI aesthetics
(Inter + purple gradient on white).

## 2. Tokens only — never hardcode colours

All colour, gradient and shadow values live in `src/styles.css`.

| Token | Use for |
| --- | --- |
| `background` / `surface-2` | page and subtle panel backgrounds |
| `card` / `border` | every card, table, list container |
| `foreground` / `muted-foreground` | primary and secondary text |
| `primary` (coral) | key actions, money out, brand marks |
| `teal` | positive values, money in, "on track" |
| `sun` (yellow) | warnings, highlights, fun money |
| `grape` | investments, goals, secondary charts |

Rules:
- Use `bg-primary`, `text-teal`, `bg-sun/25` etc. Never `text-white`, `bg-black`, `bg-[#ff0055]`.
- Inside Recharts, reference `var(--teal)`, `var(--primary)`, `var(--border)`.
- New colour needed? Add a `--token` in `:root` + `@theme inline`, then use it.

## 3. Typography

- Display / headings: `class="display"` (Bricolage Grotesque). Page title = `display text-4xl`.
- Body: Plus Jakarta Sans (default).
- Small uppercase labels: `class="kicker"`.
- Any number, price or percentage: `class="figure"` (tabular figures).
- One `<h1>` per page, sections use `<h2 class="text-lg font-bold">`.

## 4. Component vocabulary

- Cards: `rounded-3xl border border-border bg-card p-6 shadow-soft`.
- Hero/stat cards: `<SpotlightCard>` from `@/components/motion-primitives`.
- Primary buttons: `<Button className="rounded-full shadow-pop">` with a leading lucide icon.
- Pills/labels: `<Badge className="rounded-full ...">`.
- Progress: 2.5–3px tall `rounded-full bg-muted` track + animated `motion.div` fill.
- Only lucide-react icons, `h-4 w-4` in buttons/lists, `h-5 w-5` in tiles.
- Prefer existing shadcn primitives in `src/components/ui` over new markup.

## 5. Motion (framer-motion via `motion/react`)

- Wrap every page section in `<Reveal delay={i * 0.06}>`.
- Animate money figures with `<AnimatedNumber value={n} prefix="$" decimals={2} />`.
- Bars/charts animate `whileInView` with `viewport={{ once: true }}`, 0.9s `easeOut`.
- Keep easing `[0.22, 1, 0.36, 1]`, durations 0.4–1s. No infinite loops in content areas.

## 6. Adding a dashboard page

1. Create `src/routes/dashboard.<name>.tsx` with
   `createFileRoute("/dashboard/<name>")` — dots in filename, slashes in the route string.
2. Never edit `src/routeTree.gen.ts`; it regenerates.
3. Add the link to the right group in `src/components/dashboard-sidebar.tsx`
   (`MAIN` = money, `PLAN` = planning, `SYSTEM` = system) with a lucide icon.
4. The layout (`src/routes/dashboard.tsx`) already provides sidebar, top bar and padding —
   the page only renders its own content inside `mx-auto max-w-7xl` (or narrower).
5. Page skeleton: kicker → `h1.display` → subtitle → stat row → cards/tables.

## 7. Data

- Shared mock data lives in `src/lib/dashboard-data.ts` (accounts, budgets, transactions,
  holdings, goals, `money()`, `compact()`). Extend it there, do not duplicate arrays in routes.
- Format currency only through `money()` / `compact()` so minus signs and decimals stay consistent.
- When real data arrives: enable Lovable Cloud, fetch through a route loader +
  `useSuspenseQuery`, and keep the same component shapes.

## 8. SEO / metadata

Every route defines `head()` with a unique `title`, `description`, `og:title`, `og:description`.
Never reuse another page's copy; never put `og:image` on `__root`.

## 9. Accessibility & responsiveness

- Icon-only buttons need `aria-label`.
- Mobile first: grids collapse (`sm:` → `lg:`), tables get `overflow-x-auto` + `min-w-`.
- The sidebar collapses to icons on desktop and becomes a sheet on mobile — keep
  `SidebarTrigger` visible in the header.

## 10. Voice

Friendly, short, human. "Money in", "Envelopes", "Needs love", "On track".
No jargon, no exclamation-mark spam, occasional emoji in greetings only.

## Checklist before shipping a change

- [ ] Only design tokens, no hardcoded colours
- [ ] `display` / `kicker` / `figure` classes applied correctly
- [ ] Section wrapped in `Reveal`, figures use `AnimatedNumber`
- [ ] Route registered in the sidebar and has unique `head()` metadata
- [ ] Checked at 375px, 768px and 1280px widths
