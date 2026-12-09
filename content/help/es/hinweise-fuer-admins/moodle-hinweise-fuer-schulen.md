---
title: Notas sobre Moodle para centros
description: Configuración de una instalación de Moodle para inicio de sesión único en la nube
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 3
updated: 2022-05-23
translation: machine
source:
  system: confluence
  pageId: '113640783'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=113640783
---

## Configuración de una instalación de Moodle para inicio de sesión único (SSO) en la nube {#einrichtung-einer-moodle-installation-fuer-single-sign-on-sso-in-der-cloud}

> [!WARNING]
> **La configuración de un acceso SSO de Moodle a la nube ya no se admite actualmente.**
>
> Las conexiones configuradas en el pasado que se usan activamente no se ven afectadas y siguen funcionando como estaba previsto.

Archivo

### Configurar la instancia de Moodle (¡desactivado!) {#einrichten-der-moodle-instanz-deaktiviert}

En la instancia de Moodle hay que **activar** el ajuste **"Habilitar servicios web para dispositivos móviles"**; en la versión más reciente, la 3.8, en Ajustes → Administración del sitio → App móvil → Ajustes móviles.

![](<../../de/assets/113640783/Moodle 01.png>)

En algunas versiones, este ajuste puede estar en Administración del sitio → Extensiones → Servicios web → Móvil. Más información en la [documentación](https://docs.moodle.org/38/de/Mobile_Webservices).

### Configurar la nube {#einrichten-der-cloud}

Inicie sesión en la nube como administrador del centro. En el punto de menú "Administración", seleccione "Centro" y desplácese hasta "Autenticación":

![](<../../de/assets/113640783/Moodle 02.png>)

Haga clic en "Añadir sistema":

![](<../../de/assets/113640783/Moodle 03.png>)

Introduzca ahora la URL de su Moodle, p. ej., `[http://testmoodle.beispielschule.de/](http://testmoodle.beispielschule.de/)`. Como tipo debe indicarse "Moodle". Opcionalmente, si se usan varios sistemas del mismo tipo, se puede asignar un nombre. Guarde los cambios.

### Inicio de sesión y roles de usuario {#anmeldung-und-nutzerrollen}

En la página de inicio de sesión, el usuario debe hacer clic en "Más opciones" en el cuadro de inicio de sesión para ver las opciones SSO. En el menú desplegable puede elegir el centro. Si el centro solo ha configurado un sistema de inicio de sesión, no hace falta seleccionar nada más. Si hay varios sistemas, aparece un segundo desplegable con todos ellos: aquí hay que seleccionar el sistema Moodle.

Como datos de acceso se pueden usar el nombre de usuario y la contraseña de la instancia de Moodle.

En su primer inicio de sesión, el usuario debe pasar primero por un registro para configurar correctamente su cuenta en la nube.

**Todos los usuarios que inician sesión mediante Moodle son "alumnos" en la nube.**

Hay dos maneras de que el profesorado acceda a un centro con Moodle:

- El administrador del centro crea cuentas de profesor separadas en la administración de la nube (Administración → Profesores → Añadir profesor) y el profesorado usa el inicio de sesión local en lugar del de Moodle. Ventaja: configuración más rápida, estatus de profesor inmediato. Inconveniente: hay que gestionar dos combinaciones de usuario y contraseña para Moodle y la nube.
- El profesorado usa sus datos de acceso de Moodle, se registra en la SC (como alumno) y después el administrador del centro nos envía un correo a [feedback@hpi-schul-cloud.de](mailto:feedback@hpi-schul-cloud.de) con una lista de nombres que debemos promocionar a profesor. Ventaja: solo una combinación de usuario y contraseña para Moodle y la nube. Inconveniente: más trabajo para el administrador.
