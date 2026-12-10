# AGENTS.md

Instructions for coding agents (Claude Code, Codex, Copilot, Cursor, …). General project conventions are in [.github/instructions/copilot-instructions.md](.github/instructions/copilot-instructions.md); this file adds what is not obvious from the code.

## Architecture decisions

- Decisions and their reasons are recorded in [docs/adr/](docs/adr/README.md). Read the relevant ADR before changing an area it covers.
- For a new architectural decision, add a new ADR (`NNNN-title.md`, next number) and list it in `docs/adr/README.md`. Do not rewrite an accepted ADR; supersede it with a new one.

## Help center (`/help`)

Background: [ADR 0001](docs/adr/0001-hilfebereich-markdown-statt-confluence.md) (technology), [ADR 0004](docs/adr/0004-hilfebereich-aus-prototyp-kleine-einheiten.md) (small units from the prototype, context help and tour behind flags), architecture: [docs/help-center.md](docs/help-center.md), author guide (German): [content/help/README.md](content/help/README.md), design rationale: [docs/help/DESIGN_DECISIONS.md](docs/help/DESIGN_DECISIONS.md).

The help consists of small units (one question or task each) as Markdown with YAML frontmatter in `content/help/units/<topic>/<id>.md`, turned into lazy chunks by the Vite plugin `config/vite/help-content-plugin.ts`. The source prototype is the `main` branch of this repository (`svs-help-rework`).

**Where things are**

| What | Where |
| --- | --- |
| Units, topics, start page, problem solvers | `content/help/units/`, `topics.yml`, `home.yml`, `guides/` |
| Context help targets (key from code → unit / section / short text) | `content/help/kontexte.yml` |
| Pages for "help for this page" (route names) | `content/help/ui-contexts.yml`, `ui_contexts` in the frontmatter |
| Help that needs a function (feature flag, school feature) | `content/help/features.yml` |
| Translations (texts only) | `content/help/i18n/<locale>/` |
| Parser, validator, AI export, translation scaffold | `config/help-content/` |
| Store, repository, search, flags, telemetry | `src/modules/data/help/` |
| Context help (`HelpContext`, `HelpPanel`, `HelpPageButton`), unit renderer, tour slot | `src/modules/feature/help/` |
| Pages `/help`, `/help/search`, `/help/topics/:id`, `/help/first-steps`, `/help/articles/:id`, `/help/guides/:id` | `src/modules/page/help/` |

**Rules**

- After changing content or the pipeline run `npm run help:validate` and `npx vitest run config src/modules/data/help src/modules/feature/help src/modules/page/help src/modules/feature/quick-nav`. Broken links, anchors, images, context targets and unknown flags fail.
- Language in the content: "Sie" for adults; "du" only in units that obviously concern students alone (`audience: [lernende]`, e.g. age-dependent registration, tasks); for topics that also concern other users (video conference, general login, password tips) write impersonally (infinitive/passive, no direct address); when in doubt, impersonal. Terminology and gendering follow the [Glossar](https://fwu-de.atlassian.net/wiki/spaces/SVSINT/pages/1460568302/Glossar) (Confluence SVSINT, agreed with the FAR; it wins over this file): no gender signs, no generic masculine, Lernbegleitung (not Lehrkraft/Lehrende), Lernende, Admin, Nutzende; use its EN column for translations. Aim for plain language (short sentences, one idea each); see the author guide.
- Accessibility is an acceptance criterion, not a nice-to-have: see [docs/help/BARRIEREFREIHEIT.md](docs/help/BARRIEREFREIHEIT.md) and [ADR 0005](docs/adr/0005-hilfebereich-barrierefreiheit-und-einfache-sprache-als-abnahmekriterien.md). New or changed help UI must meet the checklist there. All units are `status: entwurf` until an editor reviewed them. Do not invent facts; collect open questions in `docs/help/OPEN_QUESTIONS.md`.
- Context help: put `<HelpContext id="area.what" label="…" />` into the UI and add the key with its target to `content/help/kontexte.yml` (`unit`, `unit#anchor`, `unit#kurz`). Never reference unit ids, headings or texts from components directly. Keys used in code are checked in `config/help-content/help-content.unit.ts`.
- Short texts for the small window: mark one or two sentences with `::: kurz name` … `:::` (max. ~300 characters, no images/lists/tables). Longer content opens the side panel automatically.
- Context help and tour are behind `FEATURE_HELP_CONTEXT_ENABLED` / `FEATURE_HELP_TOUR_ENABLED` (`src/modules/data/help/help-flags.ts`); for local testing `localStorage.setItem("svs.help.flags", "context,tour")`. Components check flags only through `useHelpFlags()`.
- Help about a function that can be switched off: add the topic, unit or `unit#anchor` to `content/help/features.yml`; never check feature flags in help components. Hiding happens in the store only.
- Instance-specific text: `tenants:` in the frontmatter or a `::: tenant brb thr` block; never "in Brandenburg …, in Thüringen …" in one text.
- Load help content only through `src/modules/data/help/help-content.loader.ts` / the store. Never import `virtual:help-content*` elsewhere. Loading is staged per language (index → search texts on first input → one unit with its images); keep texts and images out of the index and never load another language.
- Render help HTML only via `HelpUnitContent` or `v-dompurify-html:helpContent`.
- New help events go into the `HelpTelemetryEvent` union only; no person, account or school ids, free text only for searches without a result.
- Images: alt text required, WebP in `content/help/assets/img/` (max. 1400 px wide).

**Translations**

- German is the source. A translation lives in `content/help/i18n/<locale>/units/<topic>/<id>.md` with the same anchors, `::: tenant` and `::: kurz` blocks; start from `npm run help:scaffold -- <locale> <id>`. Missing units fall back to German automatically; do not copy German units as placeholders.
- `source_hash` ties a translation to the German version; the validator reports outdated translations. Agent translations keep `status: entwurf`.
- UI texts: `src/locales/<locale>.ts`, keys `pages.help.*` and `feature.help.*` (all four languages).
