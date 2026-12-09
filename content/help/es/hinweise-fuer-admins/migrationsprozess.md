---
title: Proceso de migración
description: ¡Bienvenido a la migración de datos del portal escolar a la Schul-Cloud Brandenburg!
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 11
updated: 2025-07-15
translation: machine
source:
  system: confluence
  pageId: '196739599'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=196739599
---

**¡Bienvenido a la migración de datos del portal escolar a la Schul-Cloud Brandenburg!**

¿De qué se trata?

En el estado de Brandeburgo conectaremos la gestión de usuarios y clases directamente con el portal escolar.

Esto significa que la información de las cuentas de usuario, como nombre, dirección de correo y rol de permisos, ya no se mantiene localmente en la Schul-Cloud Brandenburg, sino de forma centralizada en weBBschule, desde donde se obtiene. Para que todos los datos se transfieran correctamente y todos puedan seguir accediendo a sus contenidos didácticos, necesitamos una única vez su ayuda con la migración de datos. Al finalizar la migración, todos los usuarios podrán iniciar sesión en su cuenta existente con el acceso del portal escolar.

¿Para qué sirve la migración?

Con la conexión directa al portal escolar queremos simplificar la gestión de usuarios y clases.

Tras la conexión ya no será necesario mantener sus datos en paralelo en la nube y en el portal escolar (weBBschule).

Además, todos los usuarios tendrán un acceso unificado (nombre de usuario y contraseña) tanto al portal escolar como a la nube.

¿Qué tiene que hacer?

> [!WARNING]
> **¡Ordene antes de empezar!**
>
> Antes de iniciar el proceso de migración, debería depurar las cuentas de su centro a través de la gestión de usuarios.
>
> En concreto, esto significa:
>
> -   ¡Elimine todas las cuentas de **alumnado y profesorado** que no estén completamente registradas!
> -   ¡Elimine las cuentas de prueba que no necesite!
>
> **¿Por qué?**
>
> Tras la migración, la gestión de usuarios se realiza íntegramente mediante el portal escolar.
> **Las cuentas** que no se vinculen con el portal escolar **solo podrán ser editadas después por nuestro soporte**.

**¿Cuál es el siguiente paso?**

→ ¡Compare los datos que llegan del portal escolar con los datos de su nube!

El centro se encuentra actualmente en la fase de transferencia y en modo de migración. La migración de las cuentas se realiza sobre la base del último curso escolar.

En el primer paso se muestra la información de las cuentas que recibimos del portal escolar (izquierda).

A cada cuenta debe asignársele la cuenta local de la nube (derecha), si existe.

![](../../de/assets/196739599/image2022-2-21_16-48-56.png)

✅ En el mejor de los casos, todas las cuentas existentes se reconocen de inmediato y aparecen automáticamente como cuenta vinculada ![](../../de/assets/196739599/account-switch-outline.png).

***Explicación de los iconos de filtro***

<table class="relative-table wrapped confluenceTable" style="width: 49.808%;"><colgroup><col style="width: 8.04851%;"><col style="width: 91.9515%;"></colgroup><tbody><tr><th><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-plus.png" alt=""></span></span></p></div></th><th><span style="color:var(--ds-text,#172b4d);">La cuenta del portal escolar no se ha encontrado en la nube. Se crea una cuenta nueva para ella en la nube.&nbsp;</span></th></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-switch.png" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">&nbsp;La cuenta del portal escolar se ha vinculado manualmente con una cuenta existente de la nube.</span></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-switch-outline.png" alt=""></span></span></p></div></td><td class="confluenceTd"><p class="text-sm"><span style="color:var(--ds-text,#172b4d);">&nbsp;La cuenta del portal escolar se ha vinculado automáticamente con una cuenta existente.</span></p></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/flag-outline.webp" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">Puede marcar con una bandera las entradas que quiera señalar y quizá revisar más tarde en conjunto.&nbsp;&nbsp;</span></td></tr></tbody></table>

**📄 La preparación de un vistazo**

1. Depure su Schul-Cloud y elimine todas las cuentas **de alumnado y profesorado** que no estén completamente registradas o que solo existan con fines de prueba.
2. ¡Inicie la migración de cuentas haciendo clic en el botón ![](../../de/assets/196739599/image2022-6-9_17-47-36.png)! (⏱ ≤ 1 hora)
3. ¡Compruebe la asignación automática! (Si el nombre y el apellido del portal escolar coinciden con los datos de la Schul-Cloud, se realiza una asignación automática.)
    1. Para las cuentas del portal escolar que aún no tienen una cuenta local asignada, puede hacerse con el icono del lápiz.
        → En la ventana que se abre se puede buscar por nombre y realizar la asignación manualmente.
    2. Las cuentas del portal escolar sin asignación se crean de nuevo en la Schul-Cloud Brandenburg.
    3. Las cuentas existentes que no se hayan asignado a ninguna cuenta del portal escolar pueden eliminarse tras la migración mediante una solicitud al soporte.

**¿Cómo continúa?**

En el *resumen* obtiene una visión general de todas las vinculaciones y cuentas recién creadas.

Estas vinculaciones deben confirmarse y guardarse. Con ello, la información del portal escolar se vincula con las cuentas existentes y finaliza el modo de migración del centro.

Al terminar la fase de transferencia se inicia la sincronización (⏱ ≤ 1 hora).

✅ A continuación, todos los usuarios pueden iniciar sesión también en la Schul-Cloud con su cuenta del portal escolar.
