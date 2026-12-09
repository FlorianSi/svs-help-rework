---
title: Cambio de curso escolar con LDAP
description: Para que el cambio de curso escolar con un sistema LDAP sea lo más fluido posible, le damos como administrador una pequeña lista de comprobación. Los detalles se explican en el vídeo.
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 7
updated: 2026-08-24
translation: machine
source:
  system: confluence
  pageId: '123407528'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=123407528
---

**Para que el cambio de curso escolar con un sistema LDAP sea lo más fluido posible, le damos primero como *administrador* una pequeña lista de comprobación. Los detalles de cada paso se explican en el vídeo.**

> [!WARNING]
> **Plazo de semanas**
>
> Tenga en cuenta que el administrador del centro solo puede activar la fase de transferencia **2 semanas antes del final del curso escolar**.

**Antes, algunas indicaciones adicionales sobre la fase de transferencia:**

- La fase de transferencia sirve para "congelar" el estado dentro de la nube para que los cambios en el LDAP se puedan hacer con calma. Así, por ejemplo, el alumnado de la clase 7a no se añade simplemente al de la 8a, sino que la 8a también puede pasar a 9a antes del inicio del curso, y el alumnado puede asignarse según su nueva clase.
- Durante la fase de transferencia no se pueden añadir nuevos usuarios a la nube ni modificar los datos en ella.
- Sin embargo, las contraseñas sí se pueden cambiar en el LDAP. Los usuarios pueden usar las nuevas contraseñas también durante la fase de transferencia.
- El profesorado puede seguir creando y editando cursos y temas durante la fase de transferencia. No obstante, estos deben vincularse a las clases tras el inicio del curso escolar.
- Si la fase de transferencia no se activa manualmente, se activa automáticamente antes del inicio del nuevo curso escolar.

1. **Iniciar el cambio de curso escolar**

    En **Administración** → **Gestionar centro** se abre el resumen del cambio de curso escolar con más detalles. El paso 1 del cambio de curso está resaltado.

2. **Iniciar la fase de transferencia**

    Al hacer clic en **Iniciar fase de transferencia** aparece un aviso que recuerda las particularidades de la fase de transferencia y pide confirmar el paso. Al hacer clic en **Sí** se inicia la fase de transferencia. A partir de ahora, cada profesor y el administrador ven en la parte superior de la nube un aviso de que el centro está en la fase de transferencia. Solo el administrador puede continuar el proceso. Ahora el paso 2 está resaltado en el resumen.

3. **Ajustar los datos LDAP (en la herramienta LDAP)**

    Ahora deben hacerse los cambios del cambio de curso en su propia herramienta de gestión de datos LDAP. Se trata de cambiar el nombre de las clases correctamente y asignar el alumnado a las clases adecuadas si no ha promocionado de curso.

4. **Comprobar los datos LDAP**

    De vuelta en el resumen del cambio de curso en la nube, con el botón **Comprobar datos LDAP** puede verificar por muestreo si los datos se han tomado correctamente del LDAP. Se muestra un resumen de los datos modificados con los detalles específicos del sistema LDAP. Si todo es correcto, el administrador puede volver al resumen del cambio de curso.

5. **Confirmar los nuevos datos**

    Si todos los datos son correctos, en el resumen del cambio de curso se puede marcar la casilla **Los datos de usuarios y clases del LDAP están editados para el nuevo curso escolar**. Ahora se resalta el paso 3 en el resumen.

6. **Terminar la fase de transferencia e iniciar el nuevo curso escolar**

    Al hacer clic en **Terminar fase de transferencia** finaliza la fase de transferencia. En el siguiente resumen se muestra el nuevo curso escolar. Además, los datos antiguos no se pierden, porque se archivan según lo establecido.

> [!TIP]
> **Cambio de curso escolar en Baja Sajonia**
>
> Para indicaciones adicionales sobre el **cambio de curso escolar en Baja Sajonia**, la *iniciativa regional n-21* ha publicado muchas
>
> [**ayudas e información en su blog**](https://blog.niedersachsen.cloud/schuljahreswechsel-mit-der-nbc/). ¡No deje de visitarlo!

Si tiene preguntas sobre este tema, le atendemos con gusto en el portal de soporte habitual o por correo electrónico en [support@dbildungscloud.de](mailto:support@dbildungscloud.de)
