---
title: Migration process
description: Welcome to the data migration from the school portal to the Schul-Cloud Brandenburg!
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

**Welcome to the data migration from the school portal to the Schul-Cloud Brandenburg!**

What is it about?

In the state of Brandenburg, we will connect user and class management directly to the school portal.

This means that user account information such as name, email address and permission role is no longer maintained locally in the Schul-Cloud Brandenburg but centrally in weBBschule and obtained from there. So that all data is transferred correctly and everyone can still access their teaching content, we need your help once with the data migration. Once the migration is complete, all users can log in to their existing account with the school portal login.

What is the migration for?

With the direct connection to the school portal, we want to simplify the management of users and classes.

After the connection, it will no longer be necessary to maintain your data in parallel both in the cloud and in the school portal (weBBschule).

In addition, all users will then have uniform access (username and password) to both the school portal and the cloud.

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
> After the migration, user management takes place entirely via the school portal.
> **Accounts** that are not linked to the school portal **can afterwards only be edited by our support**.

**What is the next step?**

→ Compare the data coming from the school portal with the data from your cloud!

The school is currently in the transfer phase and in migration mode. The migration of user accounts is carried out on the basis of the last school year.

In the first step, the user account information we receive from the school portal is displayed (left).

Each user account must be assigned the cloud's local user account (right), if one exists.

![](../../de/assets/196739599/image2022-2-21_16-48-56.png)

✅ At best, all existing accounts are recognised immediately and appear automatically as a linked account ![](../../de/assets/196739599/account-switch-outline.png).

***Explanation of the filter icons***

<table class="relative-table wrapped confluenceTable" style="width: 49.808%;"><colgroup><col style="width: 8.04851%;"><col style="width: 91.9515%;"></colgroup><tbody><tr><th><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-plus.png" alt=""></span></span></p></div></th><th><span style="color:var(--ds-text,#172b4d);">The account from the school portal could not be found in the cloud. A new account is created for it in the cloud.&nbsp;</span></th></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-switch.png" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">&nbsp;The school portal account was linked manually to an existing cloud account.</span></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/account-switch-outline.png" alt=""></span></span></p></div></td><td class="confluenceTd"><p class="text-sm"><span style="color:var(--ds-text,#172b4d);">&nbsp;The school portal account was linked automatically to an existing account.</span></p></td></tr><tr><td style="text-align: center;" class="confluenceTd"><div class="content-wrapper"><p><span style="color:var(--ds-text,#172b4d);"><span class="confluence-embedded-file-wrapper confluence-embedded-manual-size"><img class="confluence-embedded-image confluence-thumbnail" draggable="false" width="40" src="../../de/assets/196739599/flag-outline.webp" alt=""></span></span></p></div></td><td class="confluenceTd"><span style="color:var(--ds-text,#172b4d);">You can flag entries that you want to mark and perhaps check together later.&nbsp;&nbsp;</span></td></tr></tbody></table>

**📄 Preparation at a glance**

1. Clean up your Schul-Cloud and delete all accounts **of students and teachers** that are not fully registered or that exist only for testing purposes.
2. Start the account migration by clicking the button ![](../../de/assets/196739599/image2022-6-9_17-47-36.png)! (⏱ ≤ 1 hour)
3. Check the automatic assignment! (If the first and last name in the school portal match the data from the Schul-Cloud, an automatic assignment takes place.)
    1. For school portal accounts that have not yet been assigned a local account, this can be done via the pencil icon.
        → In the window that opens, you can search by name and make the assignment manually.
    2. School portal accounts without an assignment are created anew in the Schul-Cloud Brandenburg.
    3. Existing user accounts that were not assigned to a school portal account can be deleted after the migration via a support request.

**What happens next?**

In the *summary* you get an overview of all links and newly created accounts.

These links must be confirmed and saved. The school portal information is linked with the existing accounts and the migration mode for the school is ended.

When the transfer phase ends, synchronisation starts (⏱ ≤ 1 hour).

✅ Afterwards, all users can also log in to the Schul-Cloud with their school portal account.
