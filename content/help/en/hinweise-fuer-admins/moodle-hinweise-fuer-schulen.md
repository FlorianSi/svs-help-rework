---
title: Moodle notes for schools
description: Setting up a Moodle installation for single sign-on in the cloud
category: hinweise-fuer-admins
roles: []
tags: []
status: importiert
order: 3
updated: 2022-05-23
translation: machine
source:
  system: confluence
  pageId: '113640783'
  path:
  - Hinweise für Admins
  url: https://docs.dbildungscloud.de/pages/viewpage.action?pageId=113640783
---

## Setting up a Moodle installation for single sign-on (SSO) in the cloud {#einrichtung-einer-moodle-installation-fuer-single-sign-on-sso-in-der-cloud}

> [!WARNING]
> **Setting up SSO access from Moodle to the cloud is currently no longer supported.**
>
> Connections that were set up in the past and are actively used are not affected and continue to work as intended.

Archive

### Setting up the Moodle instance (deactivated!) {#einrichten-der-moodle-instanz-deaktiviert}

In the Moodle instance, the **"Enable web services for mobile devices" setting** must be **activated**; in the latest version 3.8 under Settings → Site administration → Mobile app → Mobile settings.

![](<../../de/assets/113640783/Moodle 01.png>)

In some versions, this setting may be under Site administration → Plugins → Web services → Mobile. More information in the [documentation](https://docs.moodle.org/38/de/Mobile_Webservices).

### Setting up the cloud {#einrichten-der-cloud}

Log in to the cloud as a school administrator. Under the "Administration" menu item, select "School" and scroll down to "Authentication":

![](<../../de/assets/113640783/Moodle 02.png>)

Click "Add system":

![](<../../de/assets/113640783/Moodle 03.png>)

Now enter the URL of your Moodle, e.g. `[http://testmoodle.beispielschule.de/](http://testmoodle.beispielschule.de/)`. "Moodle" must be given as the type. Optionally, if several systems of the same type are used, you can give it a name. Save the changes.

### Login and user roles {#anmeldung-und-nutzerrollen}

On the login page, users now have to click "More options" in the login box to show the SSO options. The school can then be selected in the drop-down menu. If the school has set up only one login system, no further selection is needed. If several systems are set up, a second drop-down with all systems appears – select the Moodle system here.

Users can now log in with the user name and password from the Moodle instance.

When a user logs in for the first time, they first have to go through registration to set up their account in the cloud.

**All users logged in via Moodle are "students" in the cloud.**

There are two ways for teachers to join a Moodle-supported school:

- The school admin creates separate teacher accounts in the cloud administration (Administration → Teachers → Add teacher), and teachers use the local login instead of the Moodle login. Advantage: faster setup, immediate teacher status. Disadvantage: two user name/password combinations to manage for Moodle and the cloud.
- Teachers use their Moodle login details, register in the SC (as students), and then the school admin sends us an email at [feedback@hpi-schul-cloud.de](mailto:feedback@hpi-schul-cloud.de) with a list of names to upgrade to teacher. Advantage: only one user name/password combination for Moodle and the cloud. Disadvantage: more work for the admin.
