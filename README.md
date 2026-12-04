# Hilfebereich – Prototyp

Prototyp eines komplett neuen, kleinteiligen Hilfebereichs für die Schul-Cloud (dBildungscloud, Brandenburg, Niedersachsen, Thüringen).
Design und Technik orientieren sich am `nuxt-client` (Vue 3, Vuetify 3, PT Sans, Mandanten-Themes), damit Komponenten und Inhalte später direkt übernommen werden können.

## Schnellstart

```bash
npm install
npm run dev        # Inhalte bauen + Entwicklungsserver
npm run validate   # nur Inhalte prüfen (Schema, Links, Bilder, Sprache)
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
| `content/assets/` | Original-Screenshots und Dokumente (werden beim Build zu WebP) |
| `scripts/build-content.mjs` | Prüft alle Inhalte und erzeugt das Inhaltspaket `src/generated/help-content.json` |
| `scripts/import-archive.mjs` | Einmal-Import der veralteten Confluence-Seiten als archivierte Einheiten |
| `src/help-core/` | **Framework-unabhängiger Kern** (Typen, Filter, Kontext-Zuordnung, Suche) – für den nuxt-client wiederverwendbar |
| `src/components/HelpPanel.vue`, `HelpHint.vue` | **Einbettbare In-App-Hilfe** (Seitenleiste, ⓘ-Hinweis) |
| `src/pages/` | Seiten des Hilfebereichs (Start, Thema, Einheit, Suche, Problemlöser, Kontakt, Demo, Konzept) |
| `docs/CONTENT_GUIDE.md` | Redaktionsleitfaden (Regeln für Einheiten, Sprache, Syntax) |
| `docs/INTEGRATION_PLAN.md` | Plan für die Überführung in die Produktivplattform |
| `docs/OPEN_QUESTIONS.md` | Fachliche Unklarheiten aus der Umschreibung (für die Redaktion) |

## Navigation (Hash-Adressen)

`#` Start · `#thema-raeume` Thema · `#raum-erstellen` Einheit · `#loesen-anmeldung` Problemlöser · `#suche` · `#kontakt` · `#demo` In-App-Demo · `#konzept` · `#confluence-<id>` Weiterleitung alter Confluence-Links.

## Status der Inhalte

Alle Einheiten wurden KI-gestützt aus dem Confluence-Export (Stand 19.11.2026) umgeschrieben und haben den Status `entwurf`.
UI-Begriffe wurden gegen `src/locales/de.ts` des nuxt-client abgeglichen. Veraltete Seiten (Kurse, Teams, Lern-Store …) liegen als `archiviert` vor und werden nicht angezeigt.

## Hinweis zu Bildern

`content/assets/` enthält nur die Screenshots und Dokumente, die von Einheiten verwendet werden (inkl. archivierter).
Alle übrigen Originale liegen weiterhin im Blueprint-Export (`nuxt-help-center-blueprint/assets/`).
