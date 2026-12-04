# Auftrag: Hilfeartikel in kleinteilige Hilfe-Einheiten umschreiben

Du schreibst Inhalte für einen komplett neuen Hilfebereich der Schul-Cloud (dBildungscloud und Landesinstanzen Brandenburg, Niedersachsen, Thüringen). Die alten Confluence-Artikel waren lang und unübersichtlich. Neu: viele kleine Einheiten, die jeweils genau EINE Frage beantworten oder EINE Aufgabe beschreiben, damit Nutzende direkt zum gesuchten Inhalt springen können. Dieselben Einheiten werden später auch direkt in der Plattform (Seitenleiste, Dialoge) angezeigt.

## Lies zuerst vollständig
- `/home/claude/proto/docs/CONTENT_GUIDE.md` – verbindliche Regeln (Frontmatter, Typen, Umfang, Sprache, Syntax). Halte dich exakt daran.
- `/home/claude/proto/content/topics.yml` und `/home/claude/proto/content/ui-contexts.yml`
- Deine Quellartikel (Liste unten) aus `/home/claude/blueprint/nuxt-help-center-blueprint/content/articles/<ordner>/<slug>.md` – jeweils komplett lesen. Ihr Frontmatter enthält `confluence_page_id` → in `sources` übernehmen.

## Vorgehen
1. Lies alle Quellartikel deines Pakets. Plane die Einheiten: Welche Fragen/Aufgaben stecken darin? Faustregel: jede eigenständige Handlung, jedes Konzept, jede Rollen-/Rechte-Übersicht und jedes Problem wird eine eigene Einheit. Doppelte Inhalte aus mehreren Quellartikeln zusammenführen. Nichts erfinden, was nicht in den Quellen steht – aber veraltete Formulierungen modernisieren.
2. Prüfe aktuelle UI-Bezeichnungen per `grep -n "<Begriff>" /home/claude/ref-nuxt-client/src/locales/de.ts` (z. B. Buttons, Menüpunkte, Rollennamen). Bei Abweichung gilt de.ts. Mach das gezielt für die wichtigsten Buttons/Begriffe, nicht für jedes Wort.
3. Schreibe die Einheiten nach `/home/claude/proto/content/units/<topic>/<id>.md`. Status immer `entwurf`, `updated: 2026-12-05`. Gute `keywords` (Alltagsbegriffe, Synonyme, alte Begriffe wie „Kurs“, „Team“, „Lern-Store“, englische Begriffe) sind sehr wichtig für die Suche. `ui_contexts` setzen, wo die Einheit in der App sinnvoll eingeblendet werden kann.
4. Bilder: nur übernehmen, wenn sie den Schritt zeigen; Pfad `../../assets/img/<dateiname>` (Dateiname wie im Quellartikel nach `assets/images/`), aussagekräftiger Alt-Text. Lieber weniger, aber passende Bilder. Pro Einheit selten mehr als 3.
5. `unit:`-Links nur auf IDs, die du selbst in diesem Paket anlegst. Bezüge auf Themen anderer Pakete nur in Worten, ohne Link. In `related` nur IDs aus deinem Paket.
6. Prüfe mit `cd /home/claude/proto && node scripts/build-content.mjs --check --topic <topic>` (für jedes deiner Themen). Alle Fehler beheben, Warnungen möglichst auch. Wiederhole bis 0 Fehler.
7. Schreibe NUR in deine eigenen Themenordner. Ändere keine anderen Dateien.

## Qualität
- Kurz, klar, aktiv. 60–250 Wörter je Einheit. Ansprache: Sie für Erwachsene, du für Einheiten nur für Lernende. Neutrale Begriffe (Lehrende, Lernende, Nutzende, Admins, Schulleitung).
- `summary` ist der wichtigste Satz: Er erscheint in Suchtreffern und Tooltips.
- IDs sprechend und stabil, deutsch, ohne Umlaute (ae/oe/ue/ss), z. B. `passwort-zuruecksetzen`, `was-ist-ein-raum`.
- Bundeslandspezifische Inhalte über `tenants` oder `::: tenant …` kennzeichnen (dbc, brb, n21, thr).

## Abschluss-Antwort (kurz halten!)
Antworte am Ende NUR mit: Anzahl Einheiten je Thema, dann eine Zeile pro Einheit `id – Titel`, dann max. 5 Stichpunkte zu fachlichen Unklarheiten/Widersprüchen in den Quellen. Keine weiteren Erklärungen.
