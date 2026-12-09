---
title: Процес міграції в dBildungscloud
description: Про що йдеться?
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 12
updated: 2024-02-29
translation: machine
source:
  system: confluence
  pageId: '236650836'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=236650836
---

Про що йдеться?

Керувати користувачами й класами можна через систему LDAP.

Це означає, що інформація про облікові записи, як-от ім'я, адреса електронної пошти та роль доступу, більше не зберігається в хмарі, а централізовано ведеться в системі LDAP і звідти отримується.

Щоб усі дані було перенесено правильно і кожен і далі мав доступ до своїх навчальних матеріалів, нам одноразово потрібна ваша допомога в об'єднанні наявних облікових записів з обліковими записами LDAP.

Після завершення об'єднання всі користувачі зможуть входити до свого наявного облікового запису з даними для входу шкільного порталу.

Навіщо потрібна міграція?

Завдяки прямому підключенню до системи LDAP ми хочемо спростити керування користувачами та класами.

Після підключення більше не потрібно буде паралельно вести дані і в хмарі, і в системі LDAP.

Крім того, усі користувачі матимуть єдиний доступ до системи LDAP і до хмари (ім'я користувача та пароль).

Що вам потрібно зробити?

> [!WARNING]
> **Наведіть лад перед початком!**
>
> Перш ніж запускати процес міграції, очистьте облікові записи вашої школи через керування користувачами.
>
> Конкретно це означає:
>
> -   Видаліть усі облікові записи **учнів і вчителів**, які не повністю зареєстровані!
> -   Видаліть непотрібні тестові облікові записи!
>
> **Чому?**
>
> Після міграції керування користувачами повністю відбувається через систему LDAP.
> **Облікові записи**, не пов'язані із системою LDAP, **згодом зможе редагувати лише наша служба підтримки**.

**Який наступний крок?**

→ Звірте дані із системи LDAP з даними у вашій хмарі.

Ліворуч в огляді показано інформацію про облікові записи із системи LDAP. Праворуч — локальний обліковий запис хмари.

Кожному обліковому запису LDAP потрібно призначити відповідний локальний обліковий запис хмари, якщо він існує.

![](../../de/assets/236650836/image2022-12-22_17-24-17.png)

✅ В ідеальному випадку всі наявні в хмарі облікові записи одразу розпізнаються й автоматично з'являються як пов'язані. ![](../../de/assets/236650836/account-switch-outline.png).

***Пояснення значків фільтрів***

<table class="relative-table wrapped confluenceTable" style="width: 49.808%;"><colgroup><col style="width: 8.04851%;"><col style="width: 91.9515%;"></colgroup><tbody><tr><th><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/account-plus.png" alt=""></span></span></p></div></th><th><span style="color:var(--ds-text,#172b4d);">Обліковий запис із системи LDAP не знайдено в хмарі. Для нього в хмарі буде створено новий обліковий запис.&nbsp;</span></th></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/account-switch.png" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">&nbsp;Обліковий запис із системи LDAP вручну пов'язано з наявним обліковим записом.</span></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/account-switch-outline.png" alt=""></span></span></p></div></td><td class="confluenceTd"><p class="text-sm"><span style="color:var(--ds-text,#172b4d);">&nbsp;Обліковий запис із системи LDAP автоматично пов'язано з наявним обліковим записом.</span></p></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/flag-outline.webp" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">Записи, які ви хочете позначити й, можливо, пізніше перевірити разом, можна позначити прапорцем.&nbsp;&nbsp;</span></td></tr></tbody></table>

**📄 Підготовка коротко**

1. Очистьте Schul-Cloud і видаліть усі облікові записи **учнів і вчителів**, які не повністю зареєстровані або існують лише для тестування.
2. Запустіть процес зв'язування, натиснувши кнопку ![](../../de/assets/236650836/image2022-12-22_17-21-36.png)! (⏱ ≤ 1 година)
3. Перевірте автоматичне призначення! (Якщо ім'я та прізвище в системі LDAP збігаються з даними в хмарі, призначення відбувається автоматично.)
    1. Для облікових записів LDAP, яким ще не призначено локальний обліковий запис, це можна зробити через значок олівця.
        → У вікні, що відкриється, можна шукати за іменем і виконати призначення вручну.
    2. Облікові записи LDAP без призначення буде створено в хмарі заново.
    3. Наявні облікові записи, не призначені жодному обліковому запису LDAP, після міграції можна видалити через запит до служби підтримки.

**Що далі?**

У *підсумку* ви отримаєте огляд усіх зв'язків і нових облікових записів.

Ці зв'язки потрібно підтвердити й зберегти. При цьому інформацію із системи LDAP буде пов'язано з наявними обліковими записами, а режим міграції для школи завершиться.

Із завершенням фази перенесення запускається синхронізація (⏱ ≤ 1 година).

✅ Після цього всі користувачі зможуть входити й у хмару зі своїм обліковим записом LDAP.
