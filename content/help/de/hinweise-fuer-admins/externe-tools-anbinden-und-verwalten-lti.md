---
title: Externe Tools anbinden und verwalten (LTI)
description: Hier erklären wir, wie externe Tools an Ihrer Schule in der
  Admin\-Rolle eingerichtet und genutzt werden können. Dabei ist es möglich
  Tools mit verschiedenen Sc
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 13
updated: 2025-07-15
source:
  system: confluence
  pageId: "246055610"
  path:
    - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=246055610
---

Hier erklären wir, wie externe Tools an Ihrer Schule in der *Admin*\-Rolle eingerichtet und genutzt werden können. Dabei ist es möglich Tools mit verschiedenen Schnittstellen anzubinden. So wird insbesondere das LTI-Protokoll unterstützt, welches für den Bildungsbereich von großer Bedeutung ist.

* * *

Was bedeutet LTI eigentlich ❓

"LTI" steht für "Learning Tools Interoperability" und ist ein Standardprotokoll für die Integration von externen Tools und Anwendungen in eine Lernplattform oder ein Learning-Management-System (LMS).

LTI Tools ermöglichen die nahtlose Integration von Drittanbieter-Anwendungen in eine Lernplattform, sodass Lehrkräfte und Lernende zusätzliche Funktionen und Ressourcen nutzen können, ohne die Plattform wechseln zu müssen.

Voraussetzungen zur Einbindung von Externen Tools in die Cloud 🔨

Um Externe Tools in der Cloud einzubinden, müssen zunächst einige Voraussetzungen erfüllt sein. Hier sind die wichtigsten Schritte:

1. **Anlegen der Toolkonfiguration**:
    Der Systemadministrator (nicht der Schuladministrator) muss die erforderlichen Informationen sammeln, um das Tool anzulegen. Dazu gehören Angaben wie Tool-Name, Beschreibung, URL, Schlüssel und geheimer Schlüssel.

2. **Konfiguration der Tool-Berechtigungen**:
    Der Systemadministrator muss die erforderlichen Berechtigungen für das Tool festlegen. Dies kann die Art des Zugriffs auf Cloud-Daten oder die Kommunikation mit anderen Diensten umfassen.
    So unterscheiden wir die Konfigurationen der Tools bzgl. ihrer Einsatzmöglichkeiten in der Cloud zwischen *schulweit*, *kursweit* und *individuell*.

Sobald diese Voraussetzungen erfüllt sind, sind die Externen-Tools für die Nutzer:innen in der Cloud zugänglich und einsatzbereit, falls der Schuladministrator der eigenen Schule hinzufügt.

* * *

1. Klicken Sie auf **Verwaltung** und anschließend auf **Schule.** Nun wählen Sie  **Tool hinzufügen** aus.

    ![](../assets/246055610/externetool2.png)

2. Unter **Tool Auswahl** können die vorhanden Tools für die gesamte Schule aktiviert werden.

    ℹ️ Gegenwärtig ist nur Bettermarks verfügbar.

    > [!WARNING]
    > Die Tools müssen vorher von den Systemadministratoren (Cloud-Betreiber, bzw. Support) global eingerichtet werden.

    ![](../assets/246055610/image2023-7-13_10-11-48.png)

3. Bei manchen Tools können an dieser Stelle noch weitere schulweite Einstellungen getätigt und Parameter festgelegt werden.

    📘 Für Anleitungen zur Nutzung extern eingebundenen Tools wenden Sie sich bitte an die entsprechenden Anbieter.

* * *

1. Klicken Sie auf **Verwaltung** und anschließend auf **Schule**. Unter **Externe Tools** ist eine Liste aller aktivierten Tools.

    Mit dem **Mülleimer-Symbol** 🗑 können die Tools von der Schule entfernt werden.

    > [!CAUTION]
    > Die externen Tools werden dann aus **allen** Kursen entfernt.

    ![](../assets/246055610/externetool3.webp)

2. Es kann passieren, dass sich Tooleinstellungen ändern. Dann zeigt der **Status** veraltet an. Drücken Sie den **Stift** um das Tool zu bearbeiten.

    > [!WARNING]
    > Veraltete Tools sind nicht mehr startbar und müssen vorher aktualisiert werden.

    ![](../assets/246055610/externetool4.webp)

3. Drücken Sie nun auf **Aktualisieren**.

    ![](../assets/246055610/aktualisieren2.png)
