# Hilfebereich-Prototyp (Schul-Cloud)

Prototyp eines komplett neuen, kleinteiligen Hilfebereichs für die Schul-Cloud (Instanzen Brandenburg, Niedersachsen, Thüringen; die Instanz dBildungscloud gibt es nicht mehr). Er soll Kolleginnen und Kollegen gezeigt werden und später ins Produkt (nuxt-client) wandern.

## Befehle
- `npm install`, dann `npm run dev` (baut zuerst die Inhalte, startet Vite)
- `npm run validate` prüft alle Inhalte, `npm test` baut die Inhalte und testet Kernlogik und Paket, `npm run build` baut komplett (inkl. vue-tsc), `npm run export-ai` schreibt den KI-Export

## Aufbau
- `content/units/**`: Hilfe-Einheiten als Markdown mit Frontmatter (eine Frage oder Aufgabe je Einheit). Format: `docs/CONTENT_GUIDE.md`
- `content/{topics,home,ui-contexts}.yml`, `content/guides/*.yml`: Themen, Startseite, In-App-Kontexte, Problemlöser
- `content/i18n/<sprache>/**`: Übersetzungen (nur Texte; Struktur und Anker erbt die Einheit vom deutschen Original). Deutsch ist die Quelle. Regeln: `docs/CONTENT_GUIDE.md`, Abschnitt Übersetzungen
- `src/i18n/`: Oberflächentexte je Sprache (`de.ts` ist die Quelle, `en.ts` wird vom Compiler gegengeprüft)
- `scripts/build-content.mjs`: Validierung (zod, Links bis auf Abschnitte, ungenutzte Dateien) und Erzeugung des gestuften Pakets in `src/generated/` (help-index.json, help-search.json, html/<thema>.json) und der Bilder mit Maßen
- `src/help-core/`: frameworkunabhängige Logik (Repository, Suche) für spätere Wiederverwendung
- `src/pages`, `src/components`: Vue 3 + Vuetify 3 Oberfläche, Hash-Routing

## Regeln
- Nichts auf GitHub pushen ohne ausdrückliche, konkrete Freigabe. Erst lokal arbeiten.
- Anrede: „Sie“ für Erwachsene (Lehrende, Schulleitung, Admins), „du“ für Lernende. Neutrale Begriffe (Lehrende, Lernende, Nutzende) statt gegenderter Formen.
- Alle Inhalte haben Status `entwurf` (nicht fachlich geprüft). Veraltetes wird gelöscht, nicht archiviert. Keine Confluence-Inhalte, -Verweise oder -Weiterleitungen.
- Landesspezifisches über `tenants: [brb, n21, thr]` oder Block `::: tenant brb` kennzeichnen.
- Verlinkte oder in der App eingeblendete Abschnitte bekommen feste Anker (`### Titel {#anker}`).
- HTML immer über DOMPurify ausgeben; neue Messpunkte nur über den Vertrag in `src/composables/useTelemetry.ts` (datensparsam).
- Jede Struktur- und Designentscheidung muss begründet sein (Nutzen für die Besuchenden). Begründungen stehen in `docs/DESIGN_DECISIONS.md` und auf der Konzeptseite; bei Änderungen dort nachführen.
- Die Startseite bewusst schlank halten: Suche, Rollenwahl, Probleme, Themen.
- Fachliche Unklarheiten nicht erfinden, sondern in `docs/OPEN_QUESTIONS.md` sammeln.

## Weitere Dokumente
`README.md`, `docs/AGENT_BRIEF.md` (Briefing für Schreib-Agenten), `docs/INTEGRATION_PLAN.md` (Weg ins Produkt), `docs/DESIGN_DECISIONS.md`, `docs/MESSKONZEPT.md`, `docs/OPEN_QUESTIONS.md`

## Veröffentlichung
Das Teilen läuft über ein Artefakt in Claude (Build, Ordner ohne `help-docs` veröffentlichen). Dafür ist die Claude-Umgebung nötig, nicht Claude Code.
