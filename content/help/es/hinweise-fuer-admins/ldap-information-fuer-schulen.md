---
title: Información LDAP para centros
description: Para que los datos de usuario, así como los roles y la pertenencia a clases, se sincronicen correctamente en la nube, su LDAP debe aportar determinada información
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 6
updated: 2025-02-05
translation: machine
source:
  system: confluence
  pageId: '55902270'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=55902270
---

Para que los datos de usuario, así como los roles y la pertenencia a clases, se sincronicen correctamente en la nube, su LDAP debe aportar determinada información. Los siguientes puntos le ayudan a preparar el LDAP para la sincronización con la nube.

> [!NOTE]
> **Cambio de curso escolar**
>
> La información sobre el cambio de curso escolar en un centro con LDAP [se encuentra aquí.](ldap-schuljahreswechsel.md)
>
> Tenga en cuenta que debe [terminar activamente la fase de transferencia de las vacaciones de verano](ldap-schuljahreswechsel.md) para que las nuevas clases y usuarios vuelvan a sincronizarse.

## Desarrollo de la sincronización {#ablauf-der-synchronisation}

- Los usuarios se crean o actualizan periódicamente mediante el proceso de sincronización

- El inicio de sesión se realiza a través del servidor LDAP, por lo que los cambios de contraseña tienen efecto inmediato

## Requisitos (¡importante!) {#voraussetzungen-wichtig}

1. El **LDAP debe ser accesible de forma cifrada mediante ldaps://**; el puerto estándar es 10636, pero puede elegirse otro

2. En el cortafuegos debe estar **abierto hacia el exterior el puerto LDAP (p. ej. 10636)**

3. Si el cortafuegos filtra IP, es necesario **autorizar las IP**:

    <table class="wrapped confluenceTable"><colgroup><col><col><col></colgroup><tbody><tr><th class="confluenceTh"><br></th><th class="confluenceTh">IPv4</th><th class="confluenceTh">IPv6</th></tr><tr><td class="confluenceTd">Ionos 1</td><td class="confluenceTd"><p><span>185.132.46.51</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 2</td><td class="confluenceTd"><p><span>85.215.249.208</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 3</td><td class="confluenceTd"><p><span>85.215.249.184</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 4</td><td class="confluenceTd"><p><span>85.215.249.82</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos IP Range 1</td><td class="confluenceTd"><p><span>185.56.148.0<strong>/24</strong></span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos IP Range 2</td><td class="confluenceTd"><p><span>217.160.200.64<strong>/28</strong></span></p></td><td class="confluenceTd">ipv4 only</td></tr></tbody></table>

4. Debe crearse en el LDAP un usuario con contraseña que tenga acceso de lectura a todos los usuarios y grupos (p. ej. cn=schulcloud,ou=ldap,dc=suDominioEscolar,dc=de). Este usuario no debe tener en ningún caso permisos de escritura. El usuario se utilizará después para la sincronización.

    1. **Atención:** La ruta del usuario de búsqueda se introduce con un **FQDN completo**, es decir, incluyendo el dominio "DC=".

## Estructura LDAP para usuarios {#ldap-struktur-fuer-nutzer-innen}

Directorio LDAP que contiene todos los usuarios, p. ej. (ou=users):

ou=users,dc=suDominioEscolar,dc=de

**Atención:** Las "rutas de usuario" se introducen con un **FQDN abreviado**, que se compone de lo introducido y de la "ruta base" indicada más arriba en la configuración.

La ruta a un usuario se define así:

uid=max.mustermann,ou=users,dc=suDominioEscolar,dc=de

**Un usuario necesita los siguientes atributos LDAP**:

- uid (ID de inicio de sesión única, p. ej. max.musterman)

- uuid (ID única *no modificable*; el uid puede cambiar, p. ej. al casarse)

- mail (dirección de correo del usuario; *no puede estar asignada más de una vez*)

- givenName (nombre)

- sn (apellido)

- userPassword (contraseña cifrada del usuario para el inicio de sesión; la SchulCloud no la sincroniza)

- objectClass (**uno de los valores debe ser *person***)

Si los atributos tienen otro nombre en el LDAP, pueden ajustarse en el área de administración (ver vídeo).

**Roles de usuario:**

Los roles de usuario pueden configurarse como atributo (p. ej. "description") o como pertenencia a grupo (grupo LDAP mediante "memberOf").

**Atención:** Las rutas de grupo se introducen siempre con un **FQDN completo**, es decir, incluyendo el dominio "DC=".

La denominación es configurable:

- ROLE\_STUDENT (el usuario es alumno)

- ROLE\_TEACHER (el usuario es profesor)

- ROLE\_ADMIN (el usuario es administrador)

**Excluir usuarios de la sincronización**

asigne el siguiente atributo/pertenencia a grupo:

- ROLE\_NO\_SC (el usuario no desea participar en la Schul-Cloud)

## Estructura LDAP para clases {#ldap-struktur-fuer-klassen}

Opcionalmente, también se pueden sincronizar las pertenencias a clases en la Schul-Cloud. Se necesita un subdirectorio LDAP que contenga solo clases (p. ej. *ou=classes,dc=suDominioEscolar,dc=de*).

**Atención:** Se introduce con un **FQDN abreviado**, que se compone de lo introducido y de la "ruta base" indicada más arriba en la configuración.

Las clases son simplemente grupos dentro de este directorio, p. ej.: *cn=klasse-1-c,ou=classes,dc=suDominioEscolar,dc=de*

Una clase necesita los siguientes atributos (consejo - ObjectClass: groupOfUniqueNames):

- description (nombre visible) (no modificable y obligatorio)

- uniqueMember (entradas de los usuarios de la clase como rutas LDAP)

## Particularidades al usar el LDAP central de iServ en la Niedersächsische Bildungscloud {#besonderheiten-bei-der-nutzung-des-iserv-zentral-ldaps-in-der-niedersaechsischen-bildungscloud}

El uso de su LDAP de iServ resulta especialmente cómodo: si el paquete correspondiente está instalado en su servidor, su centro en Baja Sajonia se sincroniza automáticamente con la Niedersächsische Bildungscloud, sin que tenga que vincular usted mismo el LDAP como se describe aquí.

Atención: Actualmente todos los grupos de iServ se sincronizan como clases. Por ahora, lamentablemente, no se puede evitar.
