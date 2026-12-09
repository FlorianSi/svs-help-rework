---
title: Creating a .csv file
description: As an admin, you can import user data via .csv.
category: registrierung
roles: []
tags: []
status: importiert
order: 3
updated: 2025-07-14
translation: machine
source:
  system: confluence
  pageId: '56655925'
  path:
  - Registrierung
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=56655925
---

As an *admin*, you can import user data via .csv.

You can create the .csv file with a spreadsheet program, for example [with LibreOffice](csv-datei-erstellen.md), or directly in [weBBschule](csv-datei-erstellen.md).

* * *

## Creating a csv file with LibreOffice {#csv-datei-mit-libreoffice-erstellen}

1. Open your .xls user list, for example with LibreOffice.

    The header row (first row) must contain the labels *firstName*, *lastName*, *email*; the labels *class* and *birthday* are optional.

    ![](<../../de/assets/56655925/csv erstellen 1.png>)

2. In LibreOffice, click **File - Save as...**

    ![](<../../de/assets/56655925/csv erstellen 2.png>)

3. Your folder overview opens.

    Select **CSV** as the **file type**.

    Tick **Edit filter settings.**

    Click **Save**.

    ![](<../../de/assets/56655925/csv erstellen 3.png>)

4. A window for setting the field options opens.

    Under character set, select **UTF-8 encoding** so that umlauts are imported correctly.

    Under field delimiter, select a **comma**.

    Alternatively, you can also use semicolons.

    Click **OK.**

    ![](<../../de/assets/56655925/csv erstellen 4.png>)

> [!WARNING]
> **We are working on it...**
>
> When importing large data sets, an error message currently appears shortly after the start. The import still continues invisibly in the background. It takes roughly 4 minutes per 1,000 users. Please wait for this time and then refresh your browser window to check the updated user overview.
>
> **... thank you for your patience!**

* * *

## Creating a csv file in weBBschule (Brandenburg) {#csv-datei-in-webbschule-erstellen-brandenburg}

> [!WARNING]
> **Prerequisites**
>
> To export user data from weBBschule, your school leadership must give you the following rights in user management:
>
> -   Teacher management
> -   Student management - view all
>
> ![](<../../de/assets/56655925/csv erstellen 7.png>)

1. Click **Schüler** */* **Lehrer** */* **Klassen** in the menu bar (depending on what you want to export)*.*

    ![](<../../de/assets/56655925/csv erstellen 8.png>)

2. A list of all students */* teachers */* classes opens.

    Click **alle anzeigen** (show all) at the bottom right.

    Click **Liste exportieren** (export list).

    ![](<../../de/assets/56655925/csv erstellen 9.png>)

3. A window opens.

    Click **Vorlagen** (templates).

    Select **Cloud**.

    Then click **CSV** to export and save the CSV file.

    ![](<../../de/assets/56655925/csv erstellen 10.png>)
