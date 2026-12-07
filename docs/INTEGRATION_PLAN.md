# Integrationsplan: vom Prototyp zur Produktivplattform

Entwurf, Stand 08.12.2026. Grundlage für die Abstimmung mit Entwicklung, Redaktion und Betrieb.

## Zielbild

```
┌─────────────────────────────┐     build      ┌────────────────────────────┐
│ help-content (Git-Repo)     │ ─────────────▶ │ Inhaltspaket               │
│  units/**/*.md, guides, …   │  validate +    │  help-content.json + WebP  │
│  CI: Schema, Links, Sprache │  render        │  (versioniert, z. B. npm)  │
└─────────────────────────────┘                └──────────┬─────────────────┘
                                                          │
                       ┌──────────────────────────────────┼───────────────────────────────┐
                       ▼                                  ▼                               ▼
          Öffentlicher Hilfebereich            In-App-Hilfe im nuxt-client        (später) Suche/Chat,
          statisch, ohne Login, je Instanz     HelpPanel / HelpHint               Helpdesk-Vorschläge
          (z. B. hilfe.<instanz>.de)           per route.name
```

**Entscheidung:** Inhalte und Hilfeseite leben **außerhalb** des nuxt-client.
Gründe: öffentlich ohne Login, von Suchmaschinen auffindbar, verfügbar auch bei Störungen der Plattform, eigener Redaktions-Takt.
Der nuxt-client bekommt nur den kleinen Kern (`help-core`) und zwei Komponenten und lädt das Inhaltspaket.

## Phase 1 – Fundament (ca. 2–3 Sprints)

1. **Repository `help-content` anlegen** (oder Ordner in einem bestehenden Doku-Repo): Inhalte, Build-Skript, CI-Prüfung (`npm run validate` als Pflicht-Check bei Pull-Requests).
2. **Redaktions-Workflow festlegen:** Wer prüft fachlich (Status `entwurf` → `geprueft`)? Review per Pull-Request; für Nicht-Entwickler optional ein Git-basiertes Web-CMS (z. B. Decap/Tina) auf denselben Markdown-Dateien.
3. **Fachliche Prüfung der Showcase-Bereiche** (Anmelden & Konto, Räume, Bereiche) inkl. der offenen Fragen in `docs/OPEN_QUESTIONS.md`.
4. **Hilfeseite produktiv bauen:** statische Auslieferung je Instanz (Build-Variable `TENANT` statt Umschalter), echte URLs (`/raeume/raum-erstellen`) statt Hash-Adressen, Vorab-Rendering (SSG) für Suchmaschinen und Barrierefreiheit, Impressum/Datenschutz der Instanz.
5. **Messung einführen:** Ereignisse aus `docs/MESSKONZEPT.md` an die Tracking-Lösung der Plattform anbinden (heute gibt es keine), Ausgangswerte in den ersten Wochen erheben.

## Phase 2 – In-App-Hilfe im nuxt-client (ca. 1–2 Sprints)

| Schritt | Ort im nuxt-client |
|---|---|
| `help-core` übernehmen (Typen, Repository, Suche) | `src/modules/data/help/` |
| Inhaltspaket laden (Build-Zeit-Import oder Laufzeit-Fetch mit Cache) | `src/modules/data/help/help-content.service.ts` |
| `HelpPanel.vue`, `HelpHint.vue`, `UnitContent.vue` übernehmen | `src/modules/feature/help/` |
| Hilfe-Button in der Topbar öffnet Panel mit `route.name` | `src/modules/ui/layout/topbar/` |
| Sidebar-Eintrag „Hilfeartikel“ auf öffentliche Hilfeseite verlinken | `SidebarItems.composable.ts` (`sidebar-helpsection`) |
| Mandant aus `useEnvConfig().value.SC_THEME`, Rolle aus Nutzer-Rollen | bestehende Stores |
| Erste ⓘ-Hinweise an zentralen Stellen (Raum erstellen, Mitglieder, Aufgabe erstellen) | jeweilige Module |
| Kontaktformular an `HelpdeskApi` anbinden, inkl. Kontext (Seite, zuletzt gelesene Einheit) | `src/generated/serverApi/v3/api/helpdesk-api.ts` |
| HTML aus dem Paket zusätzlich mit `vue-dompurify-html` ausgeben | `UnitContent.vue` |
| CSP: Bilder aus dem Paket lokal bündeln oder Hilfe-Domain in `img-src` aufnehmen | `config/docker/nginx.conf.template` |

Die `ui_contexts` der Einheiten sind bereits die Routennamen aus `src/router/routes.ts`. Neue Routen → neuer Eintrag in `content/ui-contexts.yml`.

## Phase 3 – Pflege an Releases koppeln

1. **Impact-Erkennung:** Bei jedem Release-Tag Änderungen in `src/locales/de.ts` und Routen/Modulen ermitteln; über `ui_contexts` + Code-Zuordnung betroffene Einheiten bestimmen.
2. **UI-Begriffs-Check (deterministisch):** Fett gesetzte UI-Begriffe in Einheiten gegen `de.ts` prüfen → Liste „Begriff existiert nicht mehr“.
3. **KI-Vorschläge:** nur für betroffene Einheiten, mit Redaktionsleitfaden als Regelwerk; Ergebnis als Draft-Pull-Request, nie direkt veröffentlicht.
4. **Screenshots automatisieren:** Playwright gegen eine Demo-Schule (Seed-Daten ohne echte Personen); Screenshot-Ziele pro Einheit im Frontmatter.
5. **Nutzungsdaten:** Suchbegriffe ohne Treffer und „Hat nicht geholfen“-Klicks (datensparsam, ohne Personenbezug) als Redaktions-Backlog.

## Offene Entscheidungen

- Hosting und Domain der öffentlichen Hilfe je Instanz.
- Redaktionsverantwortung und Freigabeprozess (wer setzt `geprueft`?).
- Umgang mit Altansichten (Kurse, Teams): Wie lange werden sie noch dokumentiert?
- Mehrsprachigkeit: Der Prototyp zeigt den Weg (Deutsch + Englisch, Overlay, Rückfall). Offen: Welche Sprachen (de.ts kennt auch es/uk), wer prüft Übersetzungen, KI-gestützt mit Review?
- Barrierefreiheit: BITV-Prüfung der Hilfeseite vor Livegang.

## Abgleich mit dem Entwurf im svs-nuxt-client (Branch `claude/schulcloud-help-migration-irxj4s`)

Der Entwurf von Jan baut die Hilfe direkt im Client (`src/modules/{data,feature,page}/help`, Vite-Plugin `virtual:help-content`). Dieser Prototyp hat dessen technische Stärken übernommen (siehe `docs/DESIGN_DECISIONS.md`, Abschnitt Architektur). Für die Zusammenführung:

| Prototyp | Entwurf im Client | Vorschlag |
|---|---|---|
| `scripts/build-content.mjs` (Skript, schreibt `src/generated/`) | Vite-Plugin + `help-content.mjs` | Plugin des Clients behalten, Schema und Prüfregeln des Prototyps hineinnehmen |
| Einheiten mit `type`, `audience`, `tenants`, `ui_contexts` | Artikel mit `roles`, `context` (Schlüssel → Abschnitt) | Einheiten-Modell übernehmen; `context` als Ergänzung für Abschnitts-Kontexthilfe |
| `help-core` (Repository, Suche) | `src/modules/data/help` (Store, Suche) | Filter- und Kontextlogik aus `help-core` in den Store übernehmen |
| Seiten Start, Thema, Einheit, Problemlöser | `HelpCenter.page`, `HelpArticle.page` | Seiten des Prototyps als Pages im Client nachbauen |
| `HelpPanel`, `HelpHint` | `HelpContextButton`, `HelpSnippet` | gemeinsam entscheiden, ein Satz Komponenten |
| Hash-Routing | Router-Routen `/help`, `/help/articles/:id` | Routen des Clients |
| Deutsch + Englisch als Overlay (`content/i18n/<sprache>/`), Rückfall auf Deutsch, Sprachwahl im Benutzermenü | Sprachordner mit Fallback auf Deutsch | gemeinsam abgleichen; Sprachwahl des Clients (`LanguageMenu`, `useAppStore().locale`) statt eigener Auswahl nutzen |

Offen und mit Entwicklung und Jan zu klären: Inhalte im Frontend-Repository (Übergang) oder eigenes Content-Repository (Zielbild in beiden Entwürfen).
