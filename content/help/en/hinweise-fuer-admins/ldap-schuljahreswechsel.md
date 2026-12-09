---
title: LDAP school year change
description: To make the school year change with an LDAP system as smooth as possible, we first give you as an admin a short checklist. Further details are explained in the video.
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

**To make the school year change with an LDAP system as smooth as possible, we first give you as an *admin* a short checklist. Further details on the individual steps are explained in the video.**

> [!WARNING]
> **Two-week period**
>
> Please note that the school admin can only activate the transfer phase **2 weeks before the end of the school year**.

**First, a few additional notes on the transfer phase:**

- The transfer phase "freezes" the state within the cloud so that changes can be made calmly in the LDAP. This prevents, for example, the students of class 7a from simply being added to those of 8a; instead, 8a can also move to 9a before the school year starts, and students can be assigned according to their new classes.
- During the transfer phase, no new users can be added to the cloud and no changes can be made to the data in the cloud.
- However, passwords can be changed in the LDAP. Users can use the new passwords during the transfer phase.
- Teachers can still create and edit courses and topics during the transfer phase. However, these must be connected to the classes after the start of the school year.
- If the transfer phase is not activated manually, it is activated automatically before the start of the new school year.

1. **Starting the school year change**

    Via **Administration** → **Manage school**, the school year change overview with further details is opened. Step 1 of the school year change is highlighted.

2. **Starting the transfer phase**

    Clicking **Start transfer phase** shows a note that again points out the special features of the transfer phase and asks you to confirm the step. Clicking **Yes** starts the transfer phase. From now on, every teacher and the admin sees a note at the top of the cloud that the school is currently in the transfer phase. Only the admin can continue this process. Step 2 is now highlighted in the school year change overview.

3. **Adjusting the LDAP data (in the LDAP tool)**

    Now the changes for the school year change should be made in your own LDAP data management tool. This means renaming the classes correctly and assigning students to the right classes if they did not successfully move up a grade.

4. **Checking the LDAP data**

    Back in the school year change overview in the cloud, the **Check LDAP data** button lets you spot-check whether the data was taken over correctly from the LDAP. An overview of the changed data with the specific details from the LDAP system is shown. If everything is correct, the admin can go back to the school year change overview.

5. **Confirming the new data**

    If all data is correct, the checkbox **User and class data in the LDAP have been edited for the new school year** can be confirmed in the school year change overview. Step 3 is now highlighted in the overview.

6. **Ending the transfer phase and starting the new school year**

    Clicking **End transfer phase** ends the transfer phase. The following overview shows the new school year. The old data is not lost either, because it is archived as required.

> [!TIP]
> **School year change in Lower Saxony**
>
> For additional notes on the **school year change in Lower Saxony**, the *state initiative n-21* has published a lot of
>
> [**help and information on its blog**](https://blog.niedersachsen.cloud/schuljahreswechsel-mit-der-nbc/). Be sure to take a look!

If you have questions on this topic, we are happy to help via the familiar support portal or by email at [support@dbildungscloud.de](mailto:support@dbildungscloud.de)
