---
title: Roles y permisos en los equipos
description: Fundamentos
category: teams
type: referenz
roles: []
tags: []
status: importiert
order: 1
updated: 2026-12-08
translation: machine
source:
  system: confluence
  pageId: '426313051'
  path:
  - Teams
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=426313051
---

## Fundamentos {#grundlagen}

- **Los roles en cada equipo** no tienen, en principio, nada que ver con los roles clásicos de la nube (administrador, docente, alumno) y **pueden configurarse y asignarse de forma flexible**.
- Un equipo siempre tiene al menos una persona como propietaria. Si quiere abandonar el equipo, antes debe nombrar a otra persona como propietaria.
- En los equipos, el alumnado también puede convertirse en propietario o asumir responsabilidad con un rol de responsable, y así crear e iniciar de forma autónoma citas o videoconferencias. → Aquí está nuestro [videotutorial sobre "Compartir o ceder la dirección de equipos"](https://lernen.cloud/courses/fortbildung_sc2020/items/Oauh84ysmAVnpQJly29d8)
- Los roles _propietario_, _administrador_ y _responsable_ solo deberían asignarse a personas que sepan manejarlos con responsabilidad.

Con los equipos queremos ofrecer áreas de trabajo flexibles que pueda aprovechar en su centro según la situación.

---

## Permisos de los roles dentro de un equipo {#berechtigungen-der-rollen-innerhalb-eines-teams}

Dentro de los equipos hay distintos roles con distintos permisos. Aquí mostramos las diferencias y qué más hay que tener en cuenta.

![](<../../de/assets/426313051/Rollen und Berechtigungen 01.png>)

### Algunos principios sobre los derechos de acceso a archivos \* {#einige-grundsaetze-fuer-datei-zugriffsrechte}

1. Usted siempre tiene derechos de acceso y edición sobre los archivos de los niveles de permisos inferiores al suyo (ver resumen de permisos).
2. Cuando sube un archivo, al principio solo se comparte dentro de su nivel de permisos. Si quiere compartirlo con otros, debe configurarlo manualmente.
3. Se distingue entre derechos de lectura y de escritura.

> [!CAUTION] **\* Error en el sistema de permisos**
>
> Actualmente, por desgracia, existe un error en el sistema de permisos que hace que la configuración de uso compartido de los archivos no se aplique correctamente.
>
> Por tanto, debe contar con que todos los roles del equipo tengan acceso completo a todos los archivos del equipo y quizá también puedan eliminarlos.

### Resumen de permisos en los equipos {#uebersicht-der-berechtigungen-in-teams}

<table class="relative-table wrapped confluenceTable" style="width: 48.1809%;"><colgroup><col style="width: 38.6644%;"><col style="width: 18.2744%;"><col style="width: 14.694%;"><col style="width: 14.0786%;"><col style="width: 14.2985%;"></colgroup><tbody><tr><th style="text-align: left;" class="confluenceTh">Permisos</th><th class="confluenceTh">Participantes y<br>personas externas</th><th style="text-align: center;" class="confluenceTh">Responsable</th><th style="text-align: center;" class="confluenceTh">Administrador</th><th style="text-align: center;" class="confluenceTh">Propietario</th></tr><tr><th class="confluenceTh"><p>Subir archivos</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Ver y editar archivos, si están compartidos</p></th><td style="text-align: center;" class="confluenceTd"><p>✅</p></td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Chatear, si está habilitado</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Leer noticias</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Ver citas</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Ver la lista de miembros</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Escribir noticias</p></th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Crear citas</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th colspan="1" class="confluenceTh">Iniciar videoconferencias (mediante citas), si está habilitado</th><td colspan="1" style="text-align: center;" class="confluenceTd">➖</td><td colspan="1" style="text-align: center;" class="confluenceTd">✅</td><td colspan="1" style="text-align: center;" class="confluenceTd">✅</td><td colspan="1" style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Cambiar los roles de los usuarios</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Editar equipo (nombre, color, texto, chat sí/no)</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Cambiar la configuración predeterminada de uso compartido de archivos</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Eliminar equipo</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Acceso a todos los archivos del equipo</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td></tr></tbody></table>

### Configuración de uso compartido para los derechos de acceso en el equipo {#freigabe-einstellung-fuer-die-zugriffsrechte-im-team}

- define en conjunto los derechos de acceso para los niveles participante, persona externa y responsable/administradores/propietario
- Configuración predeterminada de los derechos de acceso a archivos y carpetas:
  - Participantes ✅
  - Personas externas✅
  - Responsable/administradores/propietario: ✅ _(no se puede desactivar)_

### Colaboración entre centros {#schuluebergreifende-zusammenarbeit}

- Se puede invitar a un equipo a docentes de otros centros
- Los docentes de otros centros se añaden inicialmente de forma automática con el rol de _administrador_ y pueden así añadir al equipo al alumnado de su centro
- La invitación se realiza mediante:
  - la dirección de correo registrada en la nube
  - selección en el directorio (según la instancia, debe hacerse un opt-out o un opt-in, o no hay alternativa)

### Particularidades {#besonderheiten}

> [!WARNING] **Rol especial de experto**
>
> - está al mismo nivel que un _**participante**_
> - no forma parte del centro
> - Actualmente en desarrollo:
>   - nombres abreviados de miembros para personas externas (p. ej. Thorsten M. en lugar de Thorsten Müller)
>   - habilitación independiente de funciones del equipo para el rol de persona externa

> [!WARNING] **Alumnado como administrador o propietario**
>
> - la invitación de usuarios externos (administradores de otros centros o personas externas) está bloqueada
> - por lo demás, todos los derechos son iguales

---

## Asignar y editar roles {#rollen-zuweisen-und-bearbeiten}

1. Haga clic en **Equipos** en el menú.

   Se abre el resumen de sus equipos.

   **Abra** el equipo a cuyos miembros quiere asignar roles.

   ![](<../../de/assets/426313051/Teamrollen vergeben 1.png>)

2. Se abre el resumen del equipo.

   Haga clic en los **tres puntos![](<../../de/assets/426313051/Teamrollen vergeben 3.png>)** junto al nombre del equipo.

   Se abre un menú desplegable.

   Haga clic allí en **Gestionar miembros del equipo.**

   ![](<../../de/assets/426313051/Teamrollen vergeben 2.png>)

3. Se abre el resumen de miembros.

   Aquí ve el reparto actual de roles.

   Haga clic en el **icono del lápiz![](<../../de/assets/426313051/Teamrollen vergeben 5.png>)** del miembro al que quiere asignar un rol.

   ![](<../../de/assets/426313051/Teamrollen vergeben 4.png>)

4. Se abre otra ventana.

   Elija allí el rol que quiere asignar a la persona.

   Confirme con **Editar participante.**

   ![](<../../de/assets/426313051/Teamrollen vergeben 6.png>)
