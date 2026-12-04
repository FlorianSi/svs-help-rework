---
id: archiv-themenwerkzeug-editor
title: Themenwerkzeug (Editor)
type: erklaerung
topic: bereiche-und-inhalte
audience:
  - alle
tenants:
  - all
summary: Archivierte Fassung des früheren Artikels „Themenwerkzeug (Editor)“.
keywords: []
ui_contexts: []
related: []
order: 900
status: archiviert
sources:
  - '98599188'
updated: '2026-12-05'
---

# Editor einrichten
Das Editor Backend ist ein weitesgehend eigenständiger Service der nur zum Anlegen einer Lesson rechte vom Schulcloud Server abfragen muss, da zu dem Zeitpunkt im Editor selbst kein Wissen über berechtigung zum Zeitpunkt des Anlgene einer neuen Lesson vorhanden ist. Das Edtior Frontend kommuniziert zwar auch mit dem Server, für den Betrieb ist eine Verbindung aber keine zwingende Voraussetzung.

## Miniale Version ohne Schulcloud-Client

### Branches:

- [Schulcloud-Server](https://github.com/schul-cloud/schulcloud-server) : develop oder master
- [Schulcloud-Editor](https://github.com/schul-cloud/schulcloud-editor) : develop
- [edtrio](https://github.com/schul-cloud/edtrio) : develop
### Environment Variablen:

- edtrio: EDITOR_API_URL (URL zur Editor API z.B. http://edtr-server:4001) SERVER_API_URL (URL zur Schulcloud Server API z.B. http://server:3030) EDITOR_SOCKET_URL (Entspicht der EDITOR_API_URL mit andererm Protokoll z.B. ws://edtr-server:4001)
- Schulcloud-Editor: DB_URL (mongodb URL mit Datenbank kennung z.B. mongodb://mongodb:27017/edtr)

### Start der Umgebung
Hinweis: Je nach Umgebung kann der erste Start des Edtior Frontends (edtrio) einige Zeit in Anspruch nehmen und ist erst komplett abgeschlossen wenn auf der Konsole die Build-Zeit ausgegeben wird.
Ein Beispiel für die Ausfühung via docker-compose (ohne Schulcloud-Server) ist auf GitHub zu finden: [https://github.com/schul-cloud/docker-compose/blob/develop/docker-compose.edtr.yml](https://github.com/schul-cloud/docker-compose/blob/develop/docker-compose.edtr.yml)
Alternativ können alle Prozesse auch local gestartet werden, dafür sind folgende Kommandos notwendig:

- Schulcloud-Server: npm run start
- Schulcloud-Editor: npm run startd
- edtrio: npm run dev

Für die Anfragen an die Server und Editor API ist ein JWT notwendig der vom Server bei einem Login zurück gegeben wird. Der JWT muss als Cookie mit dem Namen jwt abgelegt werden. Außerdem ist es notwenig eine Valide URL bei Aufruf des Edtitor an zu geben (valide courseId und lessonId) z.B.: http://localhost:1234/courses/5ca361fceeb2512ea9640961/topics/5cc049b117f06370eced7b5d

## Starten mit Schulcloud-Client
Alle Anforderungen die zum Starten ohne den Schulcloud-Client sind auch für das Starten mit dem Schulcloud-Client notwendig. Aus alle Schritte die im forigen Abschnitt beschrieben sind wird nicht weiter eingegangen und vorausgsetzt. Die einziege Abweichung besteht darin, das der edtrio mit 'npm run dev:client' gestartet werden muss.

### Branches:

- [Schulcloud-Client](https://github.com/schul-cloud/schulcloud-client) : develop oder masterEnvironment Variables:

- Client: EDTR_SOURCE (Adresse des deployten edtior frontends z.B. [https://edtrio.test.schul-cloud.org](https://edtrio.test.schul-cloud.org) ) EDITOR_URL (Adresse des Editor Backends z.B. http//edtr-server:4001)

### Start der Umgebung
Bitte Befehle zum start des Schulcloud-Server und Schulcloud-Editor im abschnitt 'Minimale Version ohne Schulcloud-Client' beahten und ebenfalls ausführen.

- Schulcloud-Client: npm run start
- edtrio: npm run dev:client

Um eine neue Lesson im Editor anzulegen, muss die Query auf der Lessonübersicht im Kurs um edtr=true erweitert werden. z.B.: http://localhost:3100/courses/0000dcfbfb5c7a3f00bf21ab?edtr=true
