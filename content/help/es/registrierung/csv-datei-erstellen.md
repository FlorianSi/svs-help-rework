---
title: Crear un archivo .csv
description: Como administrador, puede importar datos de usuarios mediante .csv.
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

Como *administrador*, puede importar datos de usuarios mediante .csv.

Puede crear el archivo .csv con un programa de hojas de cálculo, por ejemplo [con LibreOffice](csv-datei-erstellen.md), o directamente en [weBBschule](csv-datei-erstellen.md).

* * *

## Crear un archivo csv con LibreOffice {#csv-datei-mit-libreoffice-erstellen}

1. Abra su lista de usuarios .xls, por ejemplo con LibreOffice.

    La fila de encabezado (primera fila) debe contener los nombres *firstName*, *lastName*, *email*; opcionalmente también *class* y *birthday*.

    ![](<../../de/assets/56655925/csv erstellen 1.png>)

2. En LibreOffice, haga clic en **Archivo - Guardar como...**

    ![](<../../de/assets/56655925/csv erstellen 2.png>)

3. Se abre su vista de carpetas.

    Seleccione **CSV** como **tipo de archivo**.

    Marque la casilla **Editar configuración de filtros.**

    Haga clic en **Guardar**.

    ![](<../../de/assets/56655925/csv erstellen 3.png>)

4. Se abre una ventana para configurar las opciones de campo.

    En juego de caracteres, seleccione la **codificación UTF-8** para que las diéresis se importen correctamente.

    En separador de campos, elija una **coma**.

    También puede usar punto y coma.

    Haga clic en **Aceptar.**

    ![](<../../de/assets/56655925/csv erstellen 4.png>)

> [!WARNING]
> **Estamos trabajando en ello...**
>
> Al importar grandes conjuntos de datos aparece actualmente un mensaje de error poco después de empezar. Aun así, la importación continúa de forma invisible en segundo plano. Duración aproximada: unos 4 minutos por cada 1000 usuarios. Espere el tiempo correspondiente y actualice después la ventana del navegador para comprobar el resumen actualizado de usuarios.
>
> **... ¡muchas gracias por su paciencia!**

* * *

## Crear un archivo csv en weBBschule (Brandeburgo) {#csv-datei-in-webbschule-erstellen-brandenburg}

> [!WARNING]
> **Requisitos**
>
> Para poder exportar datos de usuarios desde weBBschule, la dirección de su centro debe darle en la gestión de usuarios los siguientes derechos:
>
> -   Gestión de profesorado
> -   Gestión de alumnado - ver todo
>
> ![](<../../de/assets/56655925/csv erstellen 7.png>)

1. Haga clic en la barra de menú en **Schüler** */* **Lehrer** */* **Klassen** (según lo que quiera exportar)*.*

    ![](<../../de/assets/56655925/csv erstellen 8.png>)

2. Se abre una lista de todos los alumnos */* profesores */* clases.

    Haga clic abajo a la derecha en **alle anzeigen** (mostrar todo).

    Haga clic en **Liste exportieren** (exportar lista).

    ![](<../../de/assets/56655925/csv erstellen 9.png>)

3. Se abre una ventana.

    Haga clic en **Vorlagen** (plantillas).

    Seleccione **Cloud**.

    A continuación, haga clic en **CSV** para exportar y guardar el archivo CSV.

    ![](<../../de/assets/56655925/csv erstellen 10.png>)
