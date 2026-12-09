---
title: Ролі та дозволи в командах
description: Основи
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

## Основи {#grundlagen}

- **Ролі в окремих командах** загалом не пов'язані з класичними ролями в хмарі (адміністратор, вчитель, учень) і **їх можна гнучко налаштовувати й призначати**.
- Команда завжди має принаймні одного власника. Якщо він хоче вийти з команди, спершу потрібно призначити новим власником іншу особу.
- Тож у командах учні також можуть ставати власниками або брати на себе відповідальність у ролі керівника й так самостійно створювати та запускати події чи відеоконференції. → Ось наш [відеоурок на тему «Поділитися керівництвом команди або передати його»](https://lernen.cloud/courses/fortbildung_sc2020/items/Oauh84ysmAVnpQJly29d8)
- Ролі _власника_, _адміністратора_ та _керівника_ варто надавати лише особам, які можуть відповідально з ними поводитися.

Командами ми хочемо надати гнучкі робочі простори, які ви зможете з користю застосовувати у своїй школі залежно від ситуації.

---

## Дозволи ролей у команді {#berechtigungen-der-rollen-innerhalb-eines-teams}

У командах є різні ролі з різними дозволами. Тут ми показуємо відмінності та що ще варто враховувати.

![](<../../de/assets/426313051/Rollen und Berechtigungen 01.png>)

### Кілька принципів прав доступу до файлів \* {#einige-grundsaetze-fuer-datei-zugriffsrechte}

1. Ви завжди маєте права доступу й редагування для файлів рівнів дозволів, нижчих за ваш (див. огляд дозволів).
2. Коли ви завантажуєте файл, спершу доступ до нього мають лише в межах вашого рівня дозволів. Якщо хочете надати доступ іншим, це потрібно налаштувати вручну.
3. Розрізняють права на читання та на запис.

> [!CAUTION] **\* Помилка в системі дозволів**
>
> Наразі, на жаль, у системі дозволів є помилка, через яку налаштування доступу до файлів застосовуються неправильно.
>
> Тому слід розраховувати, що всі ролі команди мають повний доступ до всіх файлів команди й можуть, можливо, їх видаляти.

### Огляд дозволів у командах {#uebersicht-der-berechtigungen-in-teams}

<table class="relative-table wrapped confluenceTable" style="width: 48.1809%;"><colgroup><col style="width: 38.6644%;"><col style="width: 18.2744%;"><col style="width: 14.694%;"><col style="width: 14.0786%;"><col style="width: 14.2985%;"></colgroup><tbody><tr><th style="text-align: left;" class="confluenceTh">Дозволи</th><th class="confluenceTh">Учасники та<br>зовнішні особи</th><th style="text-align: center;" class="confluenceTh">Керівник</th><th style="text-align: center;" class="confluenceTh">Адміністратор</th><th style="text-align: center;" class="confluenceTh">Власник</th></tr><tr><th class="confluenceTh"><p>Завантажувати файли</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Бачити й редагувати файли, якщо надано доступ</p></th><td style="text-align: center;" class="confluenceTd"><p>✅</p></td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Спілкуватися в чаті, якщо ввімкнено</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Читати новини</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Переглядати події</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Переглядати список учасників</p></th><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh"><p>Писати новини</p></th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Створювати події</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th colspan="1" class="confluenceTh">Запускати відеоконференції (через події), якщо ввімкнено</th><td colspan="1" style="text-align: center;" class="confluenceTd">➖</td><td colspan="1" style="text-align: center;" class="confluenceTd">✅</td><td colspan="1" style="text-align: center;" class="confluenceTd">✅</td><td colspan="1" style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Змінювати ролі користувачів</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Редагувати команду (назва, колір, текст, чат увімк./вимк.)</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Змінювати типовий доступ до файлів</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Видалити команду</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td></tr><tr><th class="confluenceTh">Доступ до всіх файлів команди</th><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">➖</td><td style="text-align: center;" class="confluenceTd">✅</td></tr></tbody></table>

### Налаштування доступу для прав у команді {#freigabe-einstellung-fuer-die-zugriffsrechte-im-team}

- узагальнено визначає права доступу для рівнів учасник, зовнішня особа та керівник/адміністратори/власник
- Типове налаштування прав доступу до файлів і папок:
  - Учасники ✅
  - Зовнішні особи✅
  - Керівник/адміністратори/власник: ✅ _(не можна вимкнути)_

### Співпраця між школами {#schuluebergreifende-zusammenarbeit}

- До команди можна запросити вчителів інших шкіл
- Вчителі інших шкіл спочатку автоматично додаються з роллю _адміністратора_ й тому можуть додавати до команди учнів своєї школи
- Запрошення відбувається через:
  - адресу електронної пошти, збережену в хмарі
  - вибір із каталогу (залежно від інстанції тут потрібна відмова (opt-out) чи згода (opt-in), або альтернативи немає)

### Особливості {#besonderheiten}

> [!WARNING] **Особлива роль експерта**
>
> - перебуває на тому ж рівні, що й _**учасник**_
> - не належить до школи
> - Зараз у розробці:
>   - скорочені імена учасників для зовнішніх осіб (напр. Thorsten M. замість Thorsten Müller)
>   - окреме відкриття функцій команди для ролі зовнішньої особи

> [!WARNING] **Учні як адміністратори чи власники**
>
> - запрошення зовнішніх користувачів (адміністраторів інших шкіл чи зовнішніх осіб) заблоковано
> - решта прав однакові

---

## Призначення та редагування ролей {#rollen-zuweisen-und-bearbeiten}

1. Натисніть у меню **Команди**.

   Відкриється огляд ваших команд.

   **Відкрийте** команду, учасникам якої хочете призначити ролі.

   ![](<../../de/assets/426313051/Teamrollen vergeben 1.png>)

2. Відкриється огляд команди.

   Натисніть **три крапки![](<../../de/assets/426313051/Teamrollen vergeben 3.png>)** поруч із назвою команди.

   Відкриється спадне меню.

   Натисніть там **Керувати учасниками команди.**

   ![](<../../de/assets/426313051/Teamrollen vergeben 2.png>)

3. Відкриється огляд учасників.

   Тут видно поточний розподіл ролей.

   Натисніть **значок олівця![](<../../de/assets/426313051/Teamrollen vergeben 5.png>)** учасника, якому хочете надати роль.

   ![](<../../de/assets/426313051/Teamrollen vergeben 4.png>)

4. Відкриється ще одне вікно.

   Виберіть роль, яку хочете надати особі.

   Підтвердьте кнопкою **Редагувати учасника.**

   ![](<../../de/assets/426313051/Teamrollen vergeben 6.png>)
