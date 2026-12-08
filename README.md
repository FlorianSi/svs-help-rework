# Hilfebereich – Prototyp (POC, v0.1)

> **Proof of Concept, Version 0.1.** Kein Produktivstand. Inhalte sind teilweise ungeprüft und als Entwurf gekennzeichnet; offene Fragen stehen in `docs/OPEN_QUESTIONS.md`.

Prototyp eines komplett neuen, kleinteiligen Hilfebereichs für die Schul-Cloud (Brandenburg, Niedersachsen, Thüringen).
Design und Technik orientieren sich am `nuxt-client` (Vue 3, Vuetify 3, PT Sans, Mandanten-Themes), damit Komponenten und Inhalte später direkt übernommen werden können.

## Schnellstart

```bash
npm install
npm run dev        # Inhalte bauen + Entwicklungsserver
npm run validate   # nur Inhalte prüfen (Schema, Links, Bilder, Sprache, Übersetzungen)
node scripts/build-content.mjs --scaffold en <einheit-id>   # Gerüst einer Übersetzung (Anker, Quell-Hash)
npm test           # Unit-Tests (Vitest, *.unit.ts)
npm run build      # Inhalte + Typprüfung + statischer Build nach dist/
```

`dist/` ist eine rein statische Seite (kein Server, kein Login). Sie lässt sich auf jedem Webserver oder als Artefakt veröffentlichen.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `content/units/<thema>/<id>.md` | **Die Hilfe-Einheiten** – Markdown + Frontmatter. Eine Datei = eine Frage/Aufgabe. |
| `content/topics.yml` | Themenbereiche (Reihenfolge, Icons, Beschreibung) |
| `content/ui-contexts.yml` | Erlaubte App-Kontexte (= Routennamen im nuxt-client) für die In-App-Hilfe |
| `content/guides/*.yml` | Geführte Problemlöser (Entscheidungsbäume → Einheiten) |
| `content/home.yml` | „Häufige Anliegen“ je Zielgruppe |
| `content/i18n/<sprache>/` | **Übersetzungen** (bisher Englisch): Einheiten, Themen, Startseiten-Gruppen, App-Kontexte, Problemlöser – nur Texte, Rückfall auf Deutsch |
| `src/i18n/` | Oberflächentexte je Sprache (`de.ts`, `en.ts`), `t()` und Sprachliste |
| `content/assets/` | Original-Screenshots und Dokumente (werden beim Build zu WebP) |
| `scripts/build-content.mjs` | Prüft alle Inhalte und erzeugt das gestufte Inhaltspaket in `src/generated/` (Index, Suchtexte, HTML je Thema) und WebP-Bilder mit Maßen; `--ai` schreibt zusätzlich den KI-Export nach `ai-export/` |
| `src/composables/useTelemetry.ts` | Ereignis-Vertrag des Messkonzepts (im Prototyp nur in der Sitzung) |
| `src/help-core/` | **Framework-unabhängiger Kern** (Typen, Filter, Kontext-Zuordnung, Suche) – für den nuxt-client wiederverwendbar |
| `src/components/HelpPanel.vue`, `HelpHint.vue` | **Einbettbare In-App-Hilfe** (Seitenleiste, ⓘ-Hinweis) |
| `src/pages/` | Seiten des Hilfebereichs (Start, Thema, Einheit, Suche, Problemlöser, Kontakt, Demo, Konzept) |
| `docs/CONTENT_GUIDE.md` | Redaktionsleitfaden (Regeln für Einheiten, Sprache, Syntax) |
| `docs/INTEGRATION_PLAN.md` | Plan für die Überführung in die Produktivplattform |
| `docs/OPEN_QUESTIONS.md` | Fachliche Unklarheiten aus der Umschreibung (für die Redaktion) |
| `docs/DESIGN_DECISIONS.md` | Begründung aller Struktur-, Design- und Architekturentscheidungen (mit Für und Wider) |
| `docs/MESSKONZEPT.md` | Ziel, Hypothese, Kennzahlen und Ereignisse |

## Navigation (Hash-Adressen)

`#` Start · `#thema-raeume` Thema · `#raum-erstellen` Einheit · `#ich-kann-mich-nicht-anmelden--passwort` Abschnitt einer Einheit · `#loesen-anmeldung` Problemlöser · `#suche` · `#kontakt` · `#demo` In-App-Demo · `#konzept`.

## Status der Inhalte

Alle Einheiten sind KI-gestützt entstanden und haben den Status `entwurf` (fachlich nicht geprüft).
UI-Begriffe wurden gegen `src/locales/de.ts` des nuxt-client abgeglichen. Alte Confluence-Seiten, archivierte Einheiten und Weiterleitungen gibt es nicht mehr.

## Hinweis zu Bildern

`content/assets/` enthält nur Screenshots und Dokumente, die eine Einheit verwendet; `npm run validate` warnt bei ungenutzten Dateien.
Viele Screenshots zeigen noch ältere Oberflächen. Sie sollen später automatisch gegen eine Demo-Schule neu entstehen (siehe `docs/INTEGRATION_PLAN.md`).
