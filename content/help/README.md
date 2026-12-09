# Hilfebereich – Inhalte pflegen

Alle Hilfeartikel liegen als Markdown-Dateien in diesem Ordner. Sie werden beim Build in das Frontend übernommen (Seite `/help`), sind durchsuchbar, können als Kontexthilfe in der Oberfläche eingeblendet werden und lassen sich für KI-Anwendungen exportieren.

> Die Artikel mit `status: beispiel` sind Platzhalter für den Prototyp. Sie werden durch die aus Confluence importierten Inhalte ersetzt.

## Aufbau

```
content/help/
  de/                          Sprache (weitere Sprachen später als en/, uk/, …)
    _categories.yml            Kategorien: Titel, Beschreibung, Icon, Reihenfolge, Gruppe auf der Startseite
    _start.yml                 Startseite: Gruppen der Themen und „Häufig gesucht“ je Rolle
    _guides.yml                Problemlöser: in zwei, drei Fragen vom Symptom zum passenden Abschnitt
    _synonyms.yml              Suchsynonyme: „bbb“ sucht auch „BigBlueButton“ (siehe Suche)
    _snippets/                 wiederverwendbare Bausteine (werden in Artikel eingebunden)
    assets/                    Bilder und Dateien
    raeume/                    eine Kategorie = ein Ordner
      raum-anlegen.md          ein Artikel; Dateipfad = Artikel-ID = URL (/help/articles/raeume/raum-anlegen)
```

## Sprachen

Jeder Ordner mit einer `_categories.yml` ist eine Sprache (`de/`, `en/`, `uk/` …). Nutzer bekommen die Hilfe in ihrer eingestellten Sprache, sonst Deutsch. Übersetzungen müssen nicht vollständig sein: Fehlt ein Artikel, sehen Nutzer die deutsche Fassung mit dem Hinweis „noch nicht in deiner Sprache verfügbar“. `npm run help:validate` zeigt pro Sprache, wie viele Artikel noch fehlen. Übersetzungen verweisen für Bilder auf den deutschen Ordner (`../../de/assets/…`); Screenshots werden nicht kopiert.

Automatisch übersetzte Artikel bekommen im Frontmatter `translation: machine`. Nutzer sehen dann den Hinweis „automatisch übersetzt, kann Fehler enthalten“, und der KI-Export markiert die Abschnitte als `machine_translated`. Nach redaktioneller Prüfung `translation: human` setzen oder die Zeile entfernen. Ist die deutsche Fassung neuer (`updated`) als die Übersetzung, warnt `npm run help:validate`.

Regeln für Übersetzungen:

- gleicher Dateipfad wie im Deutschen (`en/raeume/raeume-und-ihre-funktionen.md`), dann stimmen Links und Artikel-IDs
- gleiche Kontext-Schlüssel im Frontmatter
- Überschriften mit festen Ankern versehen, die sich beim Übersetzen nicht ändern: `## Create a room {#wie-erstelle-ich-einen-raum}`. Sonst zeigen Links und Kontexthilfe auf Abschnitte, die es in der Übersetzung nicht gibt; der Validator warnt dann.

## Ein Artikel

```markdown
---
title: Einen Raum anlegen
description: Ein Satz, der in Suche und Übersicht angezeigt wird.
roles: [teacher, administrator] # leer = für alle; Werte: teacher, student, administrator
type: anleitung # einstieg | erklaerung | anleitung | referenz | problemloesung (optional)
time: 2 Min. # optional: ungefährer Zeitbedarf, steht in der Kopfzeile
prerequisites: [Du bist Lehrkraft an der Schule] # optional: Voraussetzungen, als Hinweis über dem Text
related: [raeume/bereiche-und-ihre-funktionen] # optional: „Weiterführend“, vor den Vorschlägen über Tags
tenants: [brb, thr] # optional: nur für diese Instanzen (brb, n21, thr, default); fehlt = alle
tags: [raum, anlegen] # Synonyme/Suchbegriffe, die im Text nicht vorkommen
context: # Kontexthilfe: Schlüssel -> Abschnitt (~ = ganzer Artikel)
  rooms.overview: ~
  rooms.create: raum-erstellen
order: 1 # Reihenfolge innerhalb der Kategorie
updated: 2026-12-01
image: ../assets/erste-schritte/lehrer.webp # optional: Bild für die Kachel auf der Startseite
---

Einleitung …

Haben alle Artikel einer Kategorie ein `image`, zeigt die Startseite sie als Kacheln (z. B. „Erste Schritte“ je Rolle).

## Raum erstellen

1. Schritt eins
2. Schritt zwei
```

- **Überschriften** `##`/`###` gliedern den Artikel. Jede Überschrift wird zu einem Abschnitt mit eigenem Anker (`#raum-erstellen`), der verlinkt, gesucht und als Kontexthilfe eingeblendet werden kann.
- Soll ein Anker stabil bleiben, auch wenn sich die Überschrift ändert: `## Rollen im Raum {#rollen}`.
- **Links** auf andere Artikel relativ zur Datei: `[Mitglieder](mitglieder-verwalten.md#rollen-im-raum)`. So funktionieren sie auch in der GitHub-Vorschau und werden beim Build geprüft.
- **Bilder** relativ: `![Alternativtext ist Pflicht](../assets/raum-erstellen.svg)`.
- **Hinweisboxen**:
  ```markdown
  > [!NOTE] | [!TIP] | [!IMPORTANT] | [!WARNING] | [!CAUTION] Text der Box
  ```
- **Bausteine** aus `_snippets/` einbinden: `<!-- include: datenschutz-hinweis -->`. Ändert man den Baustein, ändert er sich in allen Artikeln.
- **Absätze nur für einzelne Instanzen** (Support-Adressen, Fristen, Anmeldesysteme):
  ```markdown
  ::: nur brb thr Dieser Absatz erscheint nur in Brandenburg und Thüringen. :::
  ```
  Die anderen Instanzen sehen den Block nicht; Texte für mehrere Länder müssen nicht kopiert werden. Ganze Artikel begrenzt `tenants:` im Frontmatter. Die Instanz kommt aus `SC_THEME`; Nutzende wählen nichts aus.

## Typen

`type` sagt, was jemand mit der Seite tun will. Er steht in der Kopfzeile, in der Suche und in den Themenlisten. Ohne Angabe gilt: Kategorie `erste-schritte` → `einstieg`, `probleme-beheben` → `problemloesung`, sonst kein Typ.

| Typ              | Für die Situation                                        |
| ---------------- | -------------------------------------------------------- |
| `einstieg`       | Ich bin neu und will loslegen.                           |
| `erklaerung`     | Ich will verstehen, wie etwas funktioniert.              |
| `anleitung`      | Ich will etwas Bestimmtes Schritt für Schritt tun.       |
| `referenz`       | Ich will etwas nachschlagen (Rechte, Tabellen, Grenzen). |
| `problemloesung` | Etwas klappt nicht. Aufbau: Symptom → Ursache → Lösung.  |

Ziel sind kleine Einheiten mit genau einer Frage oder Aufgabe. Lange importierte Sammelartikel lassen sich schrittweise aufteilen; die Abschnittsanker bleiben dabei über `{#anker}` stabil.

## Startseite und Problemlöser

- `_categories.yml`: `group: konto | unterricht | verwaltung` ordnet eine Kategorie einer Spalte der Startseite zu.
- `_start.yml`: Titel und Zielgruppe (`roles`) der Gruppen sowie „Häufig gesucht“ – bis zu fünf Abkürzungen je Rolle (`all`, `teacher`, `student`, `administrator`) als `{ ref: artikel#anker, label: Text }`. Gruppen für andere Rollen werden blasser, bleiben aber erreichbar.
- `_start.yml`, `landing`: die Startseite je Rolle (`teacher`, `student`, `administrator`) mit `title`, `text`, `start` (Artikel zum Einstieg) und `categories` (die Themen der Rolle, in dieser Reihenfolge). Angemeldete sehen die Startseite ihrer Rolle; die übrigen Themen folgen darunter.
- `_guides.yml`: Problemlöser. Jede Frage hat Antworten mit `next: <frage>` oder `ref: <artikel>#<anker>` (die Lösung) und optional `hint`. Die erste Frage heißt `start`.

Alle Verweise prüft `npm run help:validate` bis auf den Abschnitt.

## Hilfe zu abschaltbaren Funktionen

Manche Funktionen sind je Instanz oder Schule abgeschaltet (Videokonferenzen, Whiteboard, Raum kopieren …). Ihre Hilfe soll dort nicht erscheinen. Das steht für alle Sprachen in `content/help/_features.yml`:

```yaml
categories:
  videokonferenzen: [FEATURE_VIDEOCONFERENCE_ENABLED, school:videoconference]
articles:
  themen-inhalte/interaktives-whiteboard-nutzen: [FEATURE_TLDRAW_ENABLED]
sections:
  raeume/raeume-und-ihre-funktionen#wie-kopiere-ich-einen-raum: [FEATURE_ROOM_COPY_ENABLED]
```

- `FEATURE_…`: Flag der Server-Konfiguration ist an, `!FEATURE_…`: ist aus, `school:…`: Schul-Funktion ist an (Admins sehen die Hilfe trotzdem).
- Ein Abschnitt nimmt seine Unterabschnitte mit. Ausgeblendetes fehlt überall: Startseite, Suche, Artikel, Kontexthilfe, Abkürzungen, Problemlöser.
- Gemeinsame Hinweise nicht unter eine bedingte Überschrift hängen, sonst verschwinden sie mit.

## Kontexthilfe im Frontend

Entwicklerinnen und Entwickler verwenden nur den Schlüssel, nicht den Artikelpfad:

```vue
<HelpContextButton help-ref="room.members.roles" page-label="Mitglieder" />
<!-- ?-Button, öffnet die Seitenleiste mit dem Abschnitt, Suche und „Passend zu dieser Seite“ -->
<HelpHint help-ref="room.invitation-link" />
<!-- kleiner Hinweis direkt an einem Bedienelement; „Mehr erfahren“ öffnet die Seitenleiste -->
<HelpSnippet help-ref="administration.legend" />
<!-- Abschnitt direkt eingebettet -->
```

Welcher Artikel/Abschnitt angezeigt wird, entscheidet die Redaktion über `context:` im Artikel – Inhalte können also umgezogen werden, ohne Code anzufassen.

## Bilder

- Bilder liegen unter `assets/` und brauchen immer einen Alternativtext: `![Was zu sehen ist](../assets/…/bild.webp)`. Pfade mit Leerzeichen in spitze Klammern: `![…](<../assets/…/mein bild.png>)`.
- Angezeigt werden Bilder mit höchstens 520 × 480 px; größere lassen sich per Klick vergrößern. Kleine Bilder bis 96 px (Symbole wie „⋮“) stehen in der Textzeile; der Alternativtext nennt dann das Symbol („Stiftsymbol“).
- **Text und Bild nebeneinander** (Schritt-Anleitungen): den Abschnitt in `::: nebeneinander` … `:::` einschließen. Jeder Text steht dann links neben den Bildern, die ihm folgen, in Listen pro Schritt. Auf schmalen Flächen (auch in der Kontexthilfe) stehen Bild und Text untereinander. Beispiel: `de/kurse/archivierte-kurse.md`.
- Vor dem Einchecken optimieren: `npm run help:optimize-images` (verkleinert alle Bilder unter `content/help/<sprache>/assets` und passt die Verweise in den Artikeln an; braucht ImageMagick, pngquant und gifsicle, fehlende Werkzeuge werden übersprungen).
- **Themebare SVGs**: Einfache Screenshots (Navigation, Schaltflächen) können als `name.theme.svg` nachgebaut werden. Sie werden inline eingesetzt und folgen Theme und Dark Mode. Farben nur über die Klassen `help-svg-surface`, `-fg`, `-line`, `-primary`, `-primary-tint`, `-on-primary`, `-annotation`, `-annotation-fill`, keine festen Farbwerte, keine Skripte, keine `style`-Attribute. Beispiel: `de/assets/381583517/raeume-erstellen.theme.svg`. Details im [ADR 0001](../../docs/adr/0001-hilfebereich-markdown-statt-confluence.md).

## Suche

Die Suche verzeiht Tippfehler und findet Wortanfänge. Abkürzungen und andere Wörter für dasselbe stehen in `_synonyms.yml`, in eine Richtung: `bbb: [BigBlueButton, Videokonferenz]` heißt, wer „bbb“ tippt, findet auch Artikel mit „BigBlueButton“. Groß-/Kleinschreibung und Umlaute spielen keine Rolle. Fehlt ein Begriff, den Leute suchen, hier eintragen statt in den Artikeltext.

## Prüfen

```bash
npm run help:validate        # kaputte Links/Anker, fehlende Bilder, doppelte Kontext-Schlüssel, unbekannte Kategorien
```

Die Prüfung läuft auch in den Unit-Tests, ein kaputter Link lässt also die CI fehlschlagen. Im Dev-Server (`npm run serve`) werden Änderungen sofort angezeigt und Probleme im Terminal gemeldet.

## Confluence-Import

Zwei Schritte: Seiten holen, dann umwandeln.

```bash
# 1. Seiten + Bilder über die Confluence-REST-API laden (Artikelliste aus dem Legacy-Client)
NODE_USE_ENV_PROXY=1 npm run help:fetch -- --tutorials ../schulcloud-client/helpers/content/tutorials.json \
  --only "Räume,Aufgaben" --out .confluence-cache
#    alternativ einzelne Seiten: --ids 381583517,270827606 --category Räume

# 2. in Markdown umwandeln (Bilder in der jeweils kleinsten Variante; braucht ImageMagick/pngquant/gifsicle)
npm run help:import -- --export .confluence-cache --out content/help/de \
  --base-url https://docs.dbildungscloud.de --optimize-images
```

Statt Schritt 1 geht auch ein HTML-Export eines Bereichs (Confluence: _Bereichswerkzeuge → Inhaltswerkzeuge → Exportieren → HTML_).

Der Import übernimmt Überschriften, Schritt-Listen, Spalten-Layouts (werden aufgelöst), Info-/Tipp-/Warn-Makros (werden Hinweisboxen), Emoticons, Tabellen, Bilder und Links. Links auf andere importierte Seiten – auch Kurzlinks wie `/x/VoAkE` – werden zu relativen Markdown-Links, inklusive Abschnittsanker. Importierte Artikel bekommen `status: importiert` und werden mit einem Hinweis angezeigt, bis sie redaktionell geprüft sind (dann `status` entfernen, `roles`, `tags`, `context` ergänzen). Bestehende Dateien werden nur mit `--overwrite` überschrieben. Ein Bericht mit allen Stellen, die Nacharbeit brauchen (fehlende Alternativtexte, Links auf nicht importierte Seiten, komplexe Tabellen), landet in `content/help/import-report-<datum>.md` (nicht eingecheckt).

## Export für KI / Suche

```bash
npm run help:export-ai -- --out dist/help-export --base-url https://instanz.example
```

Erzeugt `help-chunks.jsonl` (ein Abschnitt pro Zeile mit Titel, URL, Rollen, Tags – z. B. für Embeddings/RAG), `llms.txt` (Inhaltsverzeichnis) und `llms-full.txt` (alle Artikel als Text).
