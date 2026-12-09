---
title: Connecting and managing external tools (LTI)
description: Here we explain how external tools can be set up and used at your school in the admin role. Tools with different interfaces can be connected.
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 13
updated: 2025-07-15
translation: machine
source:
  system: confluence
  pageId: '246055610'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=246055610
---

Here we explain how external tools can be set up and used at your school in the *admin* role. Tools with different interfaces can be connected. In particular, the LTI protocol is supported, which is of great importance in education.

* * *

What does LTI actually mean ❓

"LTI" stands for "Learning Tools Interoperability" and is a standard protocol for integrating external tools and applications into a learning platform or learning management system (LMS).

LTI tools allow third-party applications to be integrated seamlessly into a learning platform, so that teachers and learners can use additional functions and resources without switching platforms.

Prerequisites for integrating external tools into the cloud 🔨

To integrate external tools into the cloud, some prerequisites must first be met. Here are the most important steps:

1. **Creating the tool configuration**:
    The system administrator (not the school administrator) has to collect the information needed to create the tool. This includes the tool name, description, URL, key and secret.

2. **Configuring the tool permissions**:
    The system administrator has to set the permissions required for the tool. This can include the type of access to cloud data or communication with other services.
    We distinguish the tool configurations by how they can be used in the cloud: *school-wide*, *course-wide* and *individual*.

Once these prerequisites are met, the external tools are accessible and ready for use for the users in the cloud if the school administrator adds them to their school.

* * *

1. Click **Administration** and then **School.** Now select **Add tool**.

    ![](../../de/assets/246055610/externetool2.png)

2. Under **Tool selection**, the available tools can be activated for the whole school.

    ℹ️ Currently, only Bettermarks is available.

    > [!WARNING]
    > The tools must first be set up globally by the system administrators (cloud operator or support).

    ![](../../de/assets/246055610/image2023-7-13_10-11-48.png)

3. For some tools, further school-wide settings and parameters can be set here.

    📘 For instructions on using externally integrated tools, please contact the respective providers.

* * *

1. Click **Administration** and then **School**. Under **External tools** there is a list of all activated tools.

    The tools can be removed from the school with the **bin icon** 🗑.

    > [!CAUTION]
    > The external tools are then removed from **all** courses.

    ![](../../de/assets/246055610/externetool3.webp)

2. Tool settings may change. The **status** then shows outdated. Press the **pencil** to edit the tool.

    > [!WARNING]
    > Outdated tools can no longer be launched and must be updated first.

    ![](../../de/assets/246055610/externetool4.webp)

3. Now press **Update**.

    ![](../../de/assets/246055610/aktualisieren2.png)
