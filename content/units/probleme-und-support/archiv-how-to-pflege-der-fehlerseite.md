---
id: archiv-how-to-pflege-der-fehlerseite
title: '{How To - Pflege der Fehlerseite}'
type: erklaerung
topic: probleme-und-support
audience:
  - admins
  - lehrende
tenants:
  - all
summary: 'Archivierte Fassung des früheren Artikels „{How To - Pflege der Fehlerseite}“.'
keywords: []
ui_contexts: []
related: []
order: 900
status: archiviert
sources:
  - '149292799'
updated: '2026-12-05'
---

# {How To - Pflege der Fehlerseite}

- [Einteilung und Grundgedanke](#id-{HowToPflegederFehlerseite}-EinteilungundGrundgedanke)

- [Was sollte nicht auf der Seite landen, da sie öffentlich ist?](#id-{HowToPflegederFehlerseite}-WassolltenichtaufderSeitelanden,dasieöffentlichist?)

- [Formatierung und Pflege](#id-{HowToPflegederFehlerseite}-FormatierungundPflege) [1- In Behebung](#id-{HowToPflegederFehlerseite}-1-InBehebung) [2- Behoben](#id-{HowToPflegederFehlerseite}-2-Behoben) [3 - Bekannte Fehler und deren Workarounds](#id-{HowToPflegederFehlerseite}-3-BekannteFehlerundderenWorkarounds) [4 - Archiv](#id-{HowToPflegederFehlerseite}-4-Archiv)

- [Informationsquellen](#id-{HowToPflegederFehlerseite}-Informationsquellen)

## Einteilung und Grundgedanke
Die Grundgedanken der Seite sind:

- den Usern die wichtigsten Fehler und deren Workarounds zu zeigen
- zu zeigen, woran wir aktuell arbeiten oder was kürzlich behoben wurde
- so dem User Support Arbeit abzunehmen, so das sich das Ticketaufkommen verringert.
- das Ganze in begrenzter, übersichtlicher Form

## Was sollte nicht auf der Seite landen, da sie öffentlich ist?

- Sicherheitslücken
- Datenschutzlücken
- immer Öffentlichkeitswirksamkeit kritisch überprüfen, im Zweifel absprache mit [Markus Görlich](https://docs.dbildungscloud.de/display/~markus.teibrich) oder [Unbekannter Benutzer (gudrun.schulz)](https://docs.dbildungscloud.de/display/~gudrun.schulz)

## Formatierung und Pflege

- Generell bietet sich copy & paste der Fehlermeldungen an, sowohl beim Neu anlegen als auch beim Verschieben. Text markieren und los geht's, die Kästen drumherum werden automatisch mitkopiert[Bild offline nicht verfügbar: error]

- Wichtig: jede Kategorie hat ihre eigene Farbe!
- → auf äußeren Kasten klicken, dann Bearbeiten, dann Farbe austauschen

- Gelb (in Bearbeitung) #FFF9DC
- Grün (Behoben) #DCF5F0
- Blau (Bekannt) #E1F5FF

⚠️ Nach dem Seite updaten bitte immer! noch mal kurz checken per Sicht

Eigenheiten der Kategorien:

### 1- In Behebung
speist sich aus:

- Feueralarme
- aktueller Sprint
- nur sehr relevante Fehler darstellen, nicht jede Kleinigkeit aus dem Sprint!
- wird an etwas über eine Woche nicht gearbeitet, wandert es in Kategorie 3
### 2- Behoben

- max. die fünf neuesten relevanten Fehlerbehebungen gleichzeitig (Ausnahme: Mit einem Deployment werden mehr aLs fünf wichtige Fehler behoben)
- alles, was da runterfällt, landet im 4- Archiv
- Box für Details und Workaround kann entfernt werden
- Bitte Deployment-Datum ergänzen (Achtung: Ggf. Instanzversatz beachten)

### 3 - Bekannte Fehler und deren Workarounds
Hier können weitere Fehler gezeigt werden…

- die einen hohen JHD-Count haben oder
- für die es einen wissenswerten Workaround gibt oder
- die im nächsten Sprint behoben werden
- max. zehn Fehler

### 4 - Archiv

- Hier landet vorerst alles aus Kategorie 2
- Wir behalten die Größe des Archivs im Auge

## Informationsquellen

Im Zweifelsfall:

- Releases-Chat lesen
- die bearbeitenden QA und Entwickler fragen
- PO

Aktuelle Feueralarme:
[https://docs.hpi-schul-cloud.org/x/4gGvBw](https://docs.hpi-schul-cloud.org/x/4gGvBw)

Troubleshooting-Seite des Supports mit tollen Workarounds(Herz)
[https://docs.hpi-schul-cloud.org/x/RizGBg](https://docs.hpi-schul-cloud.org/x/RizGBg)

Alle Releases (wenn ordentlich gepflegt 😉):
[https://ticketsystem.hpi-schul-cloud.org/projects/SC?selectedItem=com.atlassian.jira.jira-projects-plugin%3Arelease-page&status=released-unreleased](https://ticketsystem.hpi-schul-cloud.org/projects/SC?selectedItem=com.atlassian.jira.jira-projects-plugin%3Arelease-page&status=released-unreleased)

Kommender Sprint & oberes Backlog:
[https://ticketsystem.hpi-schul-cloud.org/secure/RapidBoard.jspa?rapidView=79&view=planning.nodetail&issueLimit=40](https://ticketsystem.hpi-schul-cloud.org/secure/RapidBoard.jspa?rapidView=79&view=planning.nodetail&issueLimit=40)

Aktuelles Release herausfinden

- [https://dashboard.schul-cloud.dev/#/home/dashboard](https://dashboard.schul-cloud.dev/#/home/dashboard) (ggf. DevOps um Zugang bitten) oder
- Server-Version: api.hpi-schul-cloud.de/version
- Client-Version: [hpi-schul-cloud.de/version](http://hpi-schul-cloud.de/version)
- (URL austauschen für andere Instanzen)

Tickets mit hohem JHD-Count (noch nicht in Entwicklung):

| type | key | summary | assignee | reporter | priority | status | resolution | created | updated | due |
| Jira project doesn't exist or you don't have permission to view it. [View these issues in Jira](https://ticketsystem.dbildungscloud.de/secure/IssueNavigator.jspa?reset=true&jqlQuery=filter%3D13513&src=confmacro) |
