---
title: Інформація про LDAP для шкіл
description: Щоб дані користувачів, а також ролі та належність до класів правильно синхронізувалися в хмару, ваш LDAP має містити певну інформацію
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

Щоб дані користувачів, а також ролі та належність до класів правильно синхронізувалися в хмару, ваш LDAP має містити певну інформацію. Наведені нижче пункти допоможуть підготувати LDAP до синхронізації з хмарою.

> [!NOTE]
> **Перехід у новий навчальний рік**
>
> Інформацію про перехід у новий навчальний рік у школі з LDAP [можна знайти тут.](ldap-schuljahreswechsel.md)
>
> Зверніть увагу: потрібно [активно завершити фазу перенесення літніх канікул,](ldap-schuljahreswechsel.md) щоб нові класи й користувачі знову синхронізувалися.

## Перебіг синхронізації {#ablauf-der-synchronisation}

- Користувачі регулярно створюються або оновлюються через процес синхронізації

- Вхід відбувається через сервер LDAP, тому зміни паролів діють одразу

## Передумови (важливо!) {#voraussetzungen-wichtig}

1. **LDAP має бути доступним у зашифрованому вигляді через ldaps://**; стандартний порт 10636, але можна вибрати й інший

2. У брандмауері має бути **відкрито назовні порт LDAP (напр. 10636)**

3. Якщо брандмауер фільтрує IP, потрібно **дозволити IP-адреси**:

    <table class="wrapped confluenceTable"><colgroup><col><col><col></colgroup><tbody><tr><th class="confluenceTh"><br></th><th class="confluenceTh">IPv4</th><th class="confluenceTh">IPv6</th></tr><tr><td class="confluenceTd">Ionos 1</td><td class="confluenceTd"><p><span>185.132.46.51</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 2</td><td class="confluenceTd"><p><span>85.215.249.208</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 3</td><td class="confluenceTd"><p><span>85.215.249.184</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos 4</td><td class="confluenceTd"><p><span>85.215.249.82</span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos IP Range 1</td><td class="confluenceTd"><p><span>185.56.148.0<strong>/24</strong></span></p></td><td class="confluenceTd">ipv4 only</td></tr><tr><td class="confluenceTd">Ionos IP Range 2</td><td class="confluenceTd"><p><span>217.160.200.64<strong>/28</strong></span></p></td><td class="confluenceTd">ipv4 only</td></tr></tbody></table>

4. У LDAP потрібно створити користувача з паролем, який має доступ на читання до всіх користувачів і груп (напр. cn=schulcloud,ou=ldap,dc=вашШкільнийДомен,dc=de). Цей користувач у жодному разі не повинен мати прав на запис. Його згодом використовуватимуть для синхронізації.

    1. **Увага:** Шлях користувача для пошуку вводиться як **повне FQDN**, тобто повністю разом із доменом "DC=".

## Структура LDAP для користувачів {#ldap-struktur-fuer-nutzer-innen}

Каталог LDAP, у якому містяться всі користувачі, напр. (ou=users):

ou=users,dc=вашШкільнийДомен,dc=de

**Увага:** "Шлях(и) користувачів" вводяться як **скорочене FQDN**, яке складається з введеного значення та "базового шляху" вище в конфігурації.

Шлях до користувача визначається так:

uid=max.mustermann,ou=users,dc=вашШкільнийДомен,dc=de

**Користувачу потрібні такі атрибути LDAP**:

- uid (унікальний ідентифікатор входу, напр. max.musterman)

- uuid (унікальний *незмінний* ідентифікатор; uid може змінитися, напр. після шлюбу)

- mail (адреса електронної пошти користувача; *не може повторюватися*)

- givenName (ім'я)

- sn (прізвище)

- userPassword (зашифрований пароль користувача для входу; SchulCloud його не синхронізує)

- objectClass (**одне зі значень має бути *person***)

Якщо атрибути в LDAP мають інші назви, їх можна налаштувати в розділі адміністрування (див. відео).

**Ролі користувачів:**

Ролі користувачів можна налаштувати як атрибут (напр. "description") або як членство в групі (група LDAP через "memberOf").

**Увага:** Шляхи груп завжди вводяться як **повне FQDN**, тобто повністю разом із доменом "DC=".

Назви можна налаштовувати:

- ROLE\_STUDENT (користувач — учень)

- ROLE\_TEACHER (користувач — вчитель)

- ROLE\_ADMIN (користувач — адміністратор)

**Виключення користувачів із синхронізації**

призначте такий атрибут/членство в групі:

- ROLE\_NO\_SC (користувач не хоче брати участь у Schul-Cloud)

## Структура LDAP для класів {#ldap-struktur-fuer-klassen}

За бажанням у Schul-Cloud можна синхронізувати й належність до класів. Для цього потрібен підкаталог LDAP, що містить лише класи (напр. *ou=classes,dc=вашШкільнийДомен,dc=de*).

**Увага:** Вводиться як **скорочене FQDN**, яке складається з введеного значення та "базового шляху" вище в конфігурації.

Класи — це просто групи в цьому каталозі, напр.: *cn=klasse-1-c,ou=classes,dc=вашШкільнийДомен,dc=de*

Класу потрібні такі атрибути (порада — ObjectClass: groupOfUniqueNames):

- description (відображувана назва) (незмінна й обов'язкова)

- uniqueMember (записи користувачів класу у вигляді шляхів LDAP)

## Особливості використання центрального LDAP iServ у Niedersächsische Bildungscloud {#besonderheiten-bei-der-nutzung-des-iserv-zentral-ldaps-in-der-niedersaechsischen-bildungscloud}

Використовувати iServ-LDAP особливо зручно: якщо на вашому сервері встановлено відповідний пакет, ваша школа в Нижній Саксонії автоматично синхронізується з Niedersächsische Bildungscloud, і вам не потрібно самостійно підключати LDAP, як описано тут.

Увага: Наразі всі групи з iServ синхронізуються як класи. На жаль, зараз цього не уникнути.
