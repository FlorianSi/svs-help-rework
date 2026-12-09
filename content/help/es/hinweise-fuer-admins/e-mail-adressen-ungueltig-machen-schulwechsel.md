---
title: Invalidar direcciones de correo electrónico (cambio de centro)
description: Para que un alumno que cambia de centro pueda usar la nube en el nuevo centro, hay que invalidar su dirección de correo electrónico.
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 8
updated: 2025-07-15
translation: machine
source:
  system: confluence
  pageId: '123407609'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=123407609
---

Para que un alumno que cambia de centro pueda usar la nube en el nuevo centro, hay que invalidar su dirección de correo electrónico.

> [!TIP]
> **Centros con sistema LDAP**
>
> Si su centro utiliza un **sistema LDAP**, siga en su lugar las instrucciones del siguiente enlace para preparar a su alumnado para el cambio de centro: [Instrucciones LDAP](spezielle-anleitung-zum-schulwechsel-fuer-schulen-mit-ldap-system.md)

> [!NOTE]
> **Permitir el cambio de centro en la nube**
>
> Cada dirección de correo electrónico de la nube debe ser única y solo puede usarse para un usuario en un centro. Esto significa que, si una dirección ya se ha usado en otro centro, no se puede volver a usar para iniciar sesión salvo que antes se haya *invalidado* o *eliminado*.
>
> ⚠️ Al [eliminar](nutzer-innen-loeschen.md) usuarios, estos pierden todos sus datos en la nube y ya no pueden acceder a cursos, archivos, tareas, etc.
>
> Por eso, en caso de cambio de centro recomendamos invalidar la dirección de correo electrónico de los usuarios. Para ello, la dirección usada por su centro se invalida con los siguientes pasos y se le añade la marca ".wechsel".

## Cambio de la dirección de correo electrónico por los administradores {#aenderung-der-e-mail-adresse-durch-die-admins}

1. Haga clic en **Administración** en la barra de menú.

    Se abre la administración general.

    Haga clic en **Gestionar alumnado**.

    ![](<../../de/assets/123407609/Emailadresse ungültig 1.png>)

2. Se abre el resumen del alumnado.

    Haga clic en **el icono del lápiz![](<../../de/assets/123407609/Emailadresse ungültig 7.png>)** junto al alumno cuya dirección quiere cambiar.

    ![](<../../de/assets/123407609/Emailadresse ungültig 2.png>)

3. Para invalidar la dirección de correo electrónico, añada los caracteres ".wechsel" a la dirección actual, como se ve en la imagen.

    **Antes:**

    ![](<../../de/assets/123407609/Emailadresse ungültig 3.webp>)

    **Después:**

    ![](<../../de/assets/123407609/Emailadresse ungültig 4.webp>)

    Y guarde el paso haciendo clic en "Guardar"

## Invalidar su propia dirección de correo electrónico {#die-eigene-e-mail-adresse-ungueltig-machen}

1. Haga clic en el círculo con sus iniciales arriba del todo a la derecha. A continuación, haga clic en ***Ajustes***.

    ![](<../../de/assets/123407609/Emailadresse ungültig 5.png>)

2. En los ajustes de la cuenta, cambie ahora su dirección de correo electrónico. Después introduzca su contraseña y guarde el cambio.

    > [!TIP]
    > Recomendamos usar la abreviatura ".wechsel" para este proceso. Así es uniforme para los administradores del centro y les resultará más fácil encontrarle más adelante.
    >
    > En caso de duda, pregunte a los administradores de su centro para evitar malentendidos.

    ![](<../../de/assets/123407609/Emailadresse ungültig 6.webp>)
