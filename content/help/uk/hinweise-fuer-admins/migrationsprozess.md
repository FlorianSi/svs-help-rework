---
title: Процес міграції
description: Ласкаво просимо до міграції даних зі шкільного порталу в Schul-Cloud Brandenburg!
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

**Ласкаво просимо до міграції даних зі шкільного порталу в Schul-Cloud Brandenburg!**

Про що йдеться?

У землі Бранденбург ми безпосередньо підключимо керування користувачами й класами до шкільного порталу.

Це означає, що інформація про облікові записи, як-от ім'я, адреса електронної пошти та роль доступу, більше не зберігається локально в Schul-Cloud Brandenburg, а централізовано ведеться в weBBschule і звідти отримується. Щоб усі дані було перенесено правильно і кожен і далі мав доступ до своїх навчальних матеріалів, нам одноразово потрібна ваша допомога з міграцією даних. Після завершення міграції всі користувачі зможуть входити до свого наявного облікового запису з даними для входу шкільного порталу.

Навіщо потрібна міграція?

Завдяки прямому підключенню до шкільного порталу ми хочемо спростити керування користувачами та класами.

Після підключення більше не потрібно буде паралельно вести дані і в хмарі, і в шкільному порталі (weBBschule).

Крім того, усі користувачі матимуть єдиний доступ (ім'я користувача та пароль) і до шкільного порталу, і до хмари.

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
> Після міграції керування користувачами повністю відбувається через шкільний портал.
> **Облікові записи**, не пов'язані зі шкільним порталом, **згодом зможе редагувати лише наша служба підтримки**.

**Який наступний крок?**

→ Звірте дані зі шкільного порталу з даними у вашій хмарі!

Школа зараз перебуває у фазі перенесення та в режимі міграції. Міграція облікових записів виконується на основі минулого навчального року.

На першому кроці показано інформацію про облікові записи, яку ми отримуємо зі шкільного порталу (ліворуч).

Кожному обліковому запису потрібно призначити локальний обліковий запис хмари (праворуч), якщо він існує.

![](../../de/assets/196739599/image2022-2-21_16-48-56.png)

✅ У найкращому разі всі наявні облікові записи одразу розпізнаються й автоматично з'являються як пов'язані ![](../../de/assets/196739599/account-switch-outline.png).

***Пояснення значків фільтрів***

<table class="relative-table wrapped confluenceTable" style="width: 49.808%;"><colgroup><col style="width: 8.04851%;"><col style="width: 91.9515%;"></colgroup><tbody><tr><th><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-plus.png" alt=""></span></span></p></div></th><th><span style="color:var(--ds-text,#172b4d);">Обліковий запис зі шкільного порталу не знайдено в хмарі. Для нього в хмарі буде створено новий обліковий запис.&nbsp;</span></th></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-switch.png" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">&nbsp;Обліковий запис шкільного порталу вручну пов'язано з наявним обліковим записом хмари.</span></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-switch-outline.png" alt=""></span></span></p></div></td><td class="confluenceTd"><p class="text-sm"><span style="color:var(--ds-text,#172b4d);">&nbsp;Обліковий запис шкільного порталу автоматично пов'язано з наявним обліковим записом.</span></p></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/flag-outline.webp" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">Записи, які ви хочете позначити й, можливо, пізніше перевірити разом, можна позначити прапорцем.&nbsp;&nbsp;</span></td></tr></tbody></table>

**📄 Підготовка коротко**

1. Очистьте Schul-Cloud і видаліть усі облікові записи **учнів і вчителів**, які не повністю зареєстровані або існують лише для тестування.
2. Запустіть міграцію облікових записів, натиснувши кнопку ![](../../de/assets/196739599/image2022-6-9_17-47-36.png)! (⏱ ≤ 1 година)
3. Перевірте автоматичне призначення! (Якщо ім'я та прізвище в шкільному порталі збігаються з даними в Schul-Cloud, призначення відбувається автоматично.)
    1. Для облікових записів шкільного порталу, яким ще не призначено локальний обліковий запис, це можна зробити через значок олівця.
        → У вікні, що відкриється, можна шукати за іменем і виконати призначення вручну.
    2. Облікові записи шкільного порталу без призначення буде створено в Schul-Cloud Brandenburg заново.
    3. Наявні облікові записи, не призначені жодному обліковому запису шкільного порталу, після міграції можна видалити через запит до служби підтримки.

**Що далі?**

У *підсумку* ви отримаєте огляд усіх зв'язків і нових облікових записів.

Ці зв'язки потрібно підтвердити й зберегти. При цьому інформацію шкільного порталу буде пов'язано з наявними обліковими записами, а режим міграції для школи завершиться.

Із завершенням фази перенесення запускається синхронізація (⏱ ≤ 1 година).

✅ Після цього всі користувачі зможуть входити й у Schul-Cloud зі своїм обліковим записом шкільного порталу.
