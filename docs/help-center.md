# Hilfebereich ohne Confluence – Architektur (Prototyp)

> Entscheidung und Begründung: [ADR 0001](adr/0001-hilfebereich-markdown-statt-confluence.md) (Technik), [ADR 0002](adr/0002-hilfebereich-nutzermodell-aus-prototyp.md) (Nutzer- und Inhaltsmodell aus dem Prototyp).

## Ziel

Die bisher per iframe eingebundene Confluence-Hilfe wird durch einen eigenen Hilfebereich im Frontend ersetzt: modular gepflegt, durchsuchbar, als Kontexthilfe wiederverwendbar und als Grundlage für KI nutzbar.

## Entscheidung: Markdown als Zwischenschicht

```
Confluence-Export (HTML) ──help:import──▶ content/help/de/**/*.md ──Vite-Plugin──▶ virtual:help-content ──▶ /help, Kontexthilfe
                                                    │
                                                    ├──help:validate──▶ CI (Links, Anker, Kontext-Schlüssel)
                                                    └──help:export-ai──▶ help-chunks.jsonl / llms.txt (RAG, Chatbot, MCP)
```

Warum Markdown + Frontmatter statt Inhalte direkt in Vue-Komponenten oder i18n-Dateien:

- **Pflegbar ohne Frontend-Kenntnisse**, Review per Pull Request, Historie in Git, Vorschau auf GitHub.
- **Eine Quelle, mehrere Ausgaben**: Hilfeseiten, Kontexthilfe, Suchindex und KI-Export entstehen aus denselben Dateien.
- **Modular**: Abschnitte (Überschriften mit Ankern) sind die kleinste wiederverwendbare Einheit; Bausteine (`_snippets`) vermeiden Dopplungen.
- **Entkopplung über Kontext-Schlüssel**: Code referenziert `room.members.roles`, die Redaktion entscheidet, welcher Abschnitt dazu gehört.
- **Portabel**: Der Ordner `content/help` kann später unverändert in ein eigenes Repository, ein Headless-CMS oder eine Docs-Site wandern; das Frontend braucht nur das generierte JSON.

## Bausteine im Code

| Ort | Zweck |
| --- | --- |
| `content/help/` | Inhalte + Autorenleitfaden (`README.md`) |
| `config/help-content/help-content.mjs` | Parser: Frontmatter, Abschnitte, Hinweisboxen, Bausteine, Links/Bilder, Validierung |
| `config/vite/help-content-plugin.ts` | stellt `virtual:help-content` bereit (eigener Lazy-Chunk), bündelt Bilder, Live-Reload |
| `config/help-content/confluence-fetch.mjs` | lädt Seiten + Bilder über die Confluence-REST-API (Liste aus `tutorials.json` des Legacy-Clients) |
| `config/help-content/confluence-import.mjs` | Confluence-HTML-Export → Markdown inkl. Anhänge, Makros, Links, Import-Bericht |
| `config/help-content/export-ai.mjs` | JSONL-Chunks, `llms.txt`, `llms-full.txt` |
| `src/modules/data/help` | Store: Laden, Rollenfilter, Kontext-Auflösung, Volltextsuche (MiniSearch, clientseitig) |
| `src/modules/feature/help` | `HelpContextButton` (öffnet `HelpPanel`), `HelpHint`, `HelpSnippet`, `HelpArticleContent`, `useHelpContext` |
| `src/modules/page/help` | Seiten `/help` (Startseite, Thema, Suche), `/help/articles/:id` und `/help/guides/:id` (Problemlöser) |
| `src/modules/data/help/help-telemetry.ts` | Ereignis-Vertrag des Messkonzepts |
| `content/help/_features.yml`, `src/modules/data/help/help-features.ts` | Hilfe zu abschaltbaren Funktionen: Bedingungen je Kategorie/Artikel/Abschnitt, Ausblenden im Store ([ADR 0003](adr/0003-hilfebereich-rollen-startseite-und-funktionsabhaengige-inhalte.md)) |
| `landing` in `_start.yml` | Startseite je Rolle; angemeldete Nutzende landen auf der ihrer Rolle ([ADR 0003](adr/0003-hilfebereich-rollen-startseite-und-funktionsabhaengige-inhalte.md)) |

Beispielhaft angebunden: Seitenleiste auf der Räume-Übersicht und der Mitgliederseite eines Raums, Hinweis im Tab „Einladungslinks“, der Hilfelink im Räume-Willkommenshinweis zeigt auf den neuen Artikel, der Sidebar-Eintrag „Hilfeartikel“ öffnet die neue Seite. `/help/contact` bleibt vorerst im Legacy-Client.

## Suche

Clientseitig mit MiniSearch über alle Abschnitte: Präfix- und Tippfehlertoleranz, Umlaut-Normalisierung („Raume“ findet „Räume“), Gewichtung Titel > Abschnittstitel > Tags > Text, Treffer verlinken direkt auf den passenden Abschnitt. Die Suchtexte sind ein eigener Chunk pro Sprache und werden erst mit der ersten Suche geladen; Liste, Artikel und Kontexthilfe brauchen sie nicht (siehe ADR 0001, „Inkrementelles Laden“). Bei einigen hundert Artikeln unkritisch. Bei deutlich größerem Umfang: Index zur Build-Zeit vorberechnen (`MiniSearch.toJSON`) oder serverseitige Suche.

## Herkunft der bisherigen Hilfe

- Der Legacy-Client (`schulcloud-client`) rendert `/help/articles` aus `helpers/content/tutorials.json` (2 Themen, 18 Kategorien, 54 Artikel = Confluence-Seiten-IDs) und zeigt jeden Artikel unter `/help/confluence/:id` als iframe von `https://docs.dbildungscloud.de/pages/viewpage.action?pageId=<id>&frameable=true` (Bereich `SCDOK`).
- Die Confluence-REST-API ist ohne Anmeldung lesbar: `/rest/api/content/<id>?expand=body.export_view`.
- Stand Dezember 2026: 53 der 54 Seiten abrufbar (eine liefert 404), zusammen 332 Bilder / 18,9 MB.

## Größe und Build-Zeit

Gemessen mit `vite build` auf derselben Maschine:

| Inhalt                                   | Build-Zeit | Größe `dist/` |
| ---------------------------------------- | ---------- | ------------- |
| ohne Hilfeinhalte                        | 27,1 s     | 13 MB         |
| 11 Artikel, Bilder optimiert (8,4 MB)    | 26,4 s     | 21 MB         |
| alle 53 Artikel, Bilder original (20 MB) | 27,2 s     | 32 MB         |

Das Parsen aller 53 Artikel dauert ca. 150 ms. **Die Build-Zeit ist also kein Problem**; die Bilder werden von Vite nur kopiert (mit Hash im Dateinamen). Was wächst, sind Repository (jede Bildänderung bleibt in der Git-Historie), Docker-Image und `dist/`. Bildoptimierung (`config/help-content/images.mjs`): Metadaten zu entfernen bringt fast nichts (≈ 0 %), die Screenshots enthalten kaum welche. Pro Bild werden mehrere Varianten erzeugt (max. 1200 px breit, pngquant, WebP q80) und die kleinste behalten: −71 % bei PNG-Screenshots. GIF-Animationen werden mit gifsicle lossy um ca. 49 % kleiner, als MP4 wären es −88 % (bräuchte `<video>` im Renderer). Die 11 importierten Artikel brauchen damit 5,6 MB statt 8,4 MB.

## Inhalte im Frontend-Repo oder getrennt?

| Variante | Pro | Contra |
| --- | --- | --- |
| A: `content/help` im Frontend-Repo (jetzt) | einfach, Inhalte versioniert zusammen mit den Features, CI prüft Links | jede Textkorrektur = Frontend-PR + Release; Bilder blähen Repo/Image auf |
| B: Git-Submodule | Inhalte in eigenem Repo | Submodule-Pflege (Pointer-Commits, `--recursive`), Inhaltsänderung braucht trotzdem Frontend-Release |
| C: eigenes Content-Repo, baut ein Artefakt (empfohlen) | Redaktion veröffentlicht unabhängig in Minuten; Bilder raus aus Frontend-Repo/Image; Artefakt auch für KI/Chatbot nutzbar | ein Deployment mehr (statische Dateien), Kontext-Schlüssel müssen zwischen Code und Inhalt abgestimmt bleiben |

Ein Submodule löst das Problem „nur bauen, wenn sich etwas ändert“ nicht wirklich: Der Frontend-Build läuft ohnehin komplett, und das reine Neubauen kostet nichts. Der eigentliche Gewinn einer Trennung ist der **unabhängige Veröffentlichungszyklus**. Dafür passt Variante C besser:

- Content-Repo `help-content` mit den Markdown-Dateien und den Skripten aus `config/help-content`.
- CI dort: `help:validate`, dann `help:build` → `index.json` (Kategorien, Artikel, Abschnitte, vorberechneter Suchindex) plus optimierte Bilder, veröffentlicht als statische Dateien (z. B. unter `/help-content/` auf demselben nginx/S3) und `help-chunks.jsonl` für KI.
- Frontend: nur `help-content.loader.ts` ändert sich – statt `import("virtual:help-content")` ein `fetch("/help-content/de/index.json")`. Store, Suche, Seiten und Kontexthilfe bleiben gleich.
- Kontext-Schlüssel, die der Code verwendet, werden im Frontend als Liste geführt und in der Content-CI gegen die Inhalte geprüft (heute: Unit-Test `help-content.unit.ts`).

Für den Übergang reicht Variante A; der Wechsel zu C ist dank der Loader-Abstraktion klein.

## Offene Punkte / nächste Schritte

1. **Restliche Kategorien importieren** (Kurse, Videokonferenzen, Registrierung, Hinweise für Admins, …), Import-Bericht abarbeiten, Inhalte redaktionell prüfen (teils veraltete Screenshots, z. B. mit „Teams“), Alternativtexte, Rollen, Tags und Kontext-Schlüssel ergänzen.
2. **Theme-/Instanz-Varianten** (dBildungscloud, BRB, THR, NBC): gemeinsame Basis + Overrides je Theme, z. B. `content/help/de/_themes/brb/…`, oder Bedingungen im Frontmatter.
3. **Mehrsprachigkeit**: technisch fertig – ein weiterer Ordner `en/` (mit `_categories.yml`) wird automatisch als Sprache erkannt und passend zur Nutzersprache geladen. Fehlt ein Artikel oder eine Kategorie in der Sprache, wird die deutsche Fassung gezeigt (mit Hinweis und `lang="de"`). Englisch, Spanisch und Ukrainisch liegen vollständig als maschinelle Übersetzung vor (`translation: machine`, Bilder aus `de/assets`); offen ist die redaktionelle Prüfung.
4. **Bilder**: GIF-Animationen als MP4/`<video>`; häufig gezeigte, einfache Screenshots als themebares SVG (`*.theme.svg`, siehe ADR 0001) nachbauen; ggf. Auslagerung in einen Static-Bucket.
5. **Verweise ersetzen**: restliche Links auf `docs.dbildungscloud.de` (Admin-Tabellenlegende, Schuljahreswechsel, Migration-iframe …) auf Kontext-Schlüssel umstellen.
6. **KI**: `help-chunks.jsonl` in einen Vektorindex laden; Chatbot/Assistent antwortet mit Quellenlinks auf `/help/articles/…`. Optional MCP-Server, der die Chunks bereitstellt.
7. **Messkonzept anschließen**: Die Ereignisse (`help_search_no_result`, `help_feedback`, …, siehe ADR 0002) an das Tracking der Plattform hängen (`setHelpTelemetrySink`). Kennzahlen: Sucherfolg (Klick nach Suche) steigt, Suchen ohne Treffer sinken (wöchentlicher Redaktions-Backlog), „Hat geholfen“-Quote je Artikel steigt, Support-Anfragen zu Themen mit Hilfe sinken (Kontrollfaktor, Helpdesk-Tickets vor/nach Livegang).
8. **Redaktions-Workflow**: CODEOWNERS für `content/help`, ggf. Decap CMS/GitHub-Web-Editor für Nicht-Entwickler.
