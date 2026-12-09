---
title: Migration process in the dBildungscloud
description: What is it about?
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

What is it about?

Users and classes can be managed via an LDAP system.

This means that user account information such as name, email address and permission role is no longer maintained in the cloud but centrally in an LDAP system and obtained from there.

So that all data is transferred correctly and everyone can still access their teaching content, we need your help once to merge existing user accounts and LDAP user accounts.

Once the merge is complete, all users can log in to their existing account with the school portal login.

What is the migration for?

With the direct connection to an LDAP system, we want to simplify the management of users and classes.

After the connection, it will no longer be necessary to maintain your data in parallel both in the cloud and in the LDAP system.

In addition, all users will then have uniform access to the LDAP system and the cloud (username and password).

What do you need to do?

> [!WARNING]
> **Clean up before you start!**
>
> Before you start the migration process, you should clean up the accounts at your school via user management.
>
> Specifically, this means:
>
> -   Delete all accounts of **students and teachers** that are not fully registered!
> -   Delete test accounts that are not needed!
>
> **Why?**
>
> After the migration, user management takes place entirely via the LDAP system.
> **Accounts** that are not linked to the LDAP system **can afterwards only be edited by our support**.

**What is the next step?**

→ Compare the data from the LDAP system with the data from your cloud.

The left side of the overview shows the user account information from the LDAP system. On the right you see the cloud's local user account.

Each LDAP user account must be assigned the cloud's local user account, if one exists.

![](../../de/assets/236650836/image2022-12-22_17-24-17.png)

✅ Ideally, all user accounts existing in the cloud are recognised immediately and appear automatically as linked accounts. ![](../../de/assets/236650836/account-switch-outline.png).

***Explanation of the filter icons***

<table class="relative-table wrapped confluenceTable" style="width: 49.808%;"><colgroup><col style="width: 8.04851%;"><col style="width: 91.9515%;"></colgroup><tbody><tr><th><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/account-plus.png" alt=""></span></span></p></div></th><th><span style="color:var(--ds-text,#172b4d);">The account from the LDAP system could not be found in the cloud. A new account is created for it in the cloud.&nbsp;</span></th></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/account-switch.png" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">&nbsp;The account from the LDAP system was linked manually to an existing account.</span></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/account-switch-outline.png" alt=""></span></span></p></div></td><td class="confluenceTd"><p class="text-sm"><span style="color:var(--ds-text,#172b4d);">&nbsp;The account from the LDAP system was linked automatically to an existing account.</span></p></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/236650836/flag-outline.webp" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">You can flag entries that you want to mark and perhaps check together later.&nbsp;&nbsp;</span></td></tr></tbody></table>

**📄 Preparation at a glance**

1. Clean up your Schul-Cloud and delete all accounts **of students and teachers** that are not fully registered or that exist only for testing purposes.
2. Start the linking process by clicking the button ![](../../de/assets/236650836/image2022-12-22_17-21-36.png)! (⏱ ≤ 1 hour)
3. Check the automatic assignment! (If the first and last name in the LDAP system match the data from the cloud, an automatic assignment takes place.)
    1. For LDAP accounts that have not yet been assigned a local account, this can be done via the pencil icon.
        → In the window that opens, you can search by name and make the assignment manually.
    2. LDAP accounts without an assignment are created anew in the cloud.
    3. Existing user accounts that were not assigned to an LDAP account can be deleted after the migration via a support request.

**What happens next?**

In the *summary* you get an overview of all links and newly created accounts.

These links must be confirmed and saved. The information from the LDAP system is linked with the existing accounts and the migration mode for the school is ended.

When the transfer phase ends, synchronisation starts (⏱ ≤ 1 hour).

✅ Afterwards, all users can also log in to the cloud with their LDAP account.
