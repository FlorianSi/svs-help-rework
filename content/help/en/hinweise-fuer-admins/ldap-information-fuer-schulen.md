---
title: LDAP information for schools
description: For user data as well as roles and class memberships to be synchronised correctly into the cloud, your LDAP must provide certain information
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

For user data as well as roles and class memberships to be synchronised correctly into the cloud, your LDAP must provide certain information. The following points help you prepare the LDAP for synchronisation with the cloud.

> [!NOTE]
> **School year change**
>
> Information on the school year change at an LDAP school [can be found here.](ldap-schuljahreswechsel.md)
>
> Please note that you must [actively end the summer holiday transfer phase](ldap-schuljahreswechsel.md) so that new classes and users are synchronised again.

## How synchronisation works {#ablauf-der-synchronisation}

- Users are created or updated regularly through the synchronisation process

- Login takes place via the LDAP server, so password changes take effect immediately

## Prerequisites (important!) {#voraussetzungen-wichtig}

1. The **LDAP must be reachable encrypted via ldaps://**; the default port is 10636 but can be chosen differently

2. The **LDAP port (e.g. 10636) must be opened to the outside** in the firewall

3. If the firewall filters IPs, the **IPs must be allowed**:

    <table class="wrapped confluenceTable"><colgroup><col><col><col></colgroup><tbody><tr><th class="confluenceTh"><br></th><th class="confluenceTh">IPv4</th><th class="confluenceTh">IPv6</th></tr><tr><td class="confluenceTd">Ionos 1</td><td class="confluenceTd"><p><span>185.132.46.51</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 2</td><td class="confluenceTd"><p><span>85.215.249.208</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 3</td><td class="confluenceTd"><p><span>85.215.249.184</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 4</td><td class="confluenceTd"><p><span>85.215.249.82</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos IP Range 1</td><td class="confluenceTd"><p><span>185.56.148.0<strong>/24</strong></span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos IP Range 2</td><td class="confluenceTd"><p><span>217.160.200.64<strong>/28</strong></span></p></td><td class="confluenceTd">ipv4 only</td></tr></tbody></table>

4. A user with a password must be created in the LDAP who has read access to all users and groups (e.g. cn=schulcloud,ou=ldap,dc=yourSchoolDomain,dc=de). This user should under no circumstances have write permissions. The user will later be used for synchronisation.

    1. **Attention:** The search user path is entered as a **full FQDN**, i.e. completely including the "DC=" domain part.

## LDAP structure for users {#ldap-struktur-fuer-nutzer-innen}

LDAP directory containing all users, e.g. (ou=users):

ou=users,dc=yourSchoolDomain,dc=de

**Attention:** The "user path(s)" are entered as a **shortened FQDN**, which is combined from the input and the "base path" further up in the configuration.

The path to a user is defined as follows:

uid=max.mustermann,ou=users,dc=yourSchoolDomain,dc=de

**A user needs the following LDAP attributes**:

- uid (unique login ID, e.g. max.musterman)

- uuid (unique *unchangeable* ID; the uid can change, e.g. on marriage)

- mail (the user's email address; *must not be assigned more than once*)

- givenName (first name)

- sn (last name)

- userPassword (the user's encrypted password for the login process; not synchronised by the SchulCloud)

- objectClass (**one of the values must be *person***)

If the attributes have different names in your LDAP, they can be adjusted in the administration area (see video).

**User roles:**

User roles can be configured either as an attribute (e.g. "description") or as group membership (LDAP group via "memberOf").

**Attention:** Group paths are each entered as a **full FQDN**, i.e. completely including the "DC=" domain part.

The naming can be configured freely:

- ROLE\_STUDENT (user is a student)

- ROLE\_TEACHER (user is a teacher)

- ROLE\_ADMIN (user is an admin)

**Excluding users from the sync**

please assign the following attribute/group membership:

- ROLE\_NO\_SC (user does not want to take part in the Schul-Cloud)

## LDAP structure for classes {#ldap-struktur-fuer-klassen}

Optionally, class memberships can also be synchronised into the Schul-Cloud. This requires an LDAP subdirectory that contains only classes (e.g. *ou=classes,dc=yourSchoolDomain,dc=de*).

**Attention:** This is entered as a **shortened FQDN**, which is combined from the input and the "base path" further up in the configuration.

The classes are then simply groups within this directory, e.g.: *cn=klasse-1-c,ou=classes,dc=yourSchoolDomain,dc=de*

A class needs the following attributes (tip - ObjectClass: groupOfUniqueNames):

- description (display name) (unchangeable and required)

- uniqueMember (entries of the users belonging to the class as LDAP paths)

## Special features when using the iServ central LDAP in the Lower Saxony education cloud {#besonderheiten-bei-der-nutzung-des-iserv-zentral-ldaps-in-der-niedersaechsischen-bildungscloud}

Using your iServ LDAP is particularly convenient: if the corresponding package is installed on your server, your school in Lower Saxony is synchronised automatically with the Niedersächsische Bildungscloud, without you having to connect the LDAP yourself as described here.

Attention: Currently, all groups from iServ are synchronised as classes. Unfortunately, this cannot be avoided at the moment.
