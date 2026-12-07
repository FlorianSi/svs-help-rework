# Hilfebereich-Prototyp (Schul-Cloud)

Prototyp eines komplett neuen, kleinteiligen Hilfebereichs für die Schul-Cloud (Instanzen Brandenburg, Niedersachsen, Thüringen; die Instanz dBildungscloud gibt es nicht mehr). Er soll Kolleginnen und Kollegen gezeigt werden und später ins Produkt (nuxt-client) wandern.

## Befehle
- `npm install`, dann `npm run dev` (baut zuerst die Inhalte, startet Vite)
- `npm run validate` prüft alle Inhalte, `npm test` die Kernlogik, `npm run build` baut komplett (inkl. vue-tsc)

## Aufbau
- `content/units/**`: Hilfe-Einheiten als Markdown mit Frontmatter (eine Frage oder Aufgabe je Einheit). Format: `docs/CONTENT_GUIDE.md`
- `content/{topics,home,ui-contexts}.yml`, `content/guides/*.yml`: Themen, Startseite, In-App-Kontexte, Problemlöser
- `scripts/build-content.mjs`: Validierung (zod) und Erzeugung von `src/generated/help-content.json` und der Bilder
- `src/help-core/`: frameworkunabhängige Logik (Repository, Suche) für spätere Wiederverwendung
- `src/pages`, `src/components`: Vue 3 + Vuetify 3 Oberfläche, Hash-Routing

## Regeln
- Nichts auf GitHub pushen ohne ausdrückliche, konkrete Freigabe. Erst lokal arbeiten.
- Anrede: „Sie“ für Erwachsene (Lehrende, Schulleitung, Admins), „du“ für Lernende. Neutrale Begriffe (Lehrende, Lernende, Nutzende) statt gegenderter Formen.
- Alle Inhalte haben Status `entwurf` (nicht fachlich geprüft). Veraltetes liegt als `archiv-*` mit Status `archiviert` und ist ausgeblendet.
- Landesspezifisches über `tenants: [brb, n21, thr]` oder Block `::: tenant brb` kennzeichnen. Keine Verweise auf Confluence.
- Jede Struktur- und Designentscheidung muss begründet sein (Nutzen für die Besuchenden). Begründungen stehen in `docs/DESIGN_DECISIONS.md` und auf der Konzeptseite; bei Änderungen dort nachführen.
- Die Startseite bewusst schlank halten: Suche, Rollenwahl, Probleme, Themen.
- Fachliche Unklarheiten nicht erfinden, sondern in `docs/OPEN_QUESTIONS.md` sammeln.

## Weitere Dokumente
`README.md`, `docs/AGENT_BRIEF.md` (Briefing für Schreib-Agenten), `docs/INTEGRATION_PLAN.md` (Weg ins Produkt), `docs/DESIGN_DECISIONS.md`, `docs/OPEN_QUESTIONS.md`

## Veröffentlichung
Das Teilen läuft über ein Artefakt in Claude (Build, Ordner ohne `help-docs` veröffentlichen). Dafür ist die Claude-Umgebung nötig, nicht Claude Code.
