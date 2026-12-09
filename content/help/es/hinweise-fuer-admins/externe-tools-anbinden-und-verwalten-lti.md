---
title: Conectar y gestionar herramientas externas (LTI)
description: Aquí explicamos cómo configurar y usar herramientas externas en su centro con el rol de administrador. Se pueden conectar herramientas con distintas interfaces.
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

Aquí explicamos cómo configurar y usar herramientas externas en su centro con el rol de *administrador*. Se pueden conectar herramientas con distintas interfaces. En particular, se admite el protocolo LTI, de gran importancia en el ámbito educativo.

* * *

¿Qué significa LTI ❓

"LTI" significa "Learning Tools Interoperability" y es un protocolo estándar para integrar herramientas y aplicaciones externas en una plataforma de aprendizaje o un sistema de gestión del aprendizaje (LMS).

Las herramientas LTI permiten integrar sin problemas aplicaciones de terceros en una plataforma de aprendizaje, de modo que profesorado y alumnado puedan usar funciones y recursos adicionales sin cambiar de plataforma.

Requisitos para integrar herramientas externas en la nube 🔨

Para integrar herramientas externas en la nube, primero deben cumplirse algunos requisitos. Estos son los pasos más importantes:

1. **Crear la configuración de la herramienta**:
    El administrador del sistema (no el del centro) debe reunir la información necesaria para crear la herramienta. Esto incluye el nombre, la descripción, la URL, la clave y la clave secreta.

2. **Configurar los permisos de la herramienta**:
    El administrador del sistema debe fijar los permisos necesarios para la herramienta. Pueden incluir el tipo de acceso a los datos de la nube o la comunicación con otros servicios.
    Distinguimos las configuraciones según su uso en la nube: *para todo el centro*, *para todo el curso* e *individual*.

Una vez cumplidos estos requisitos, las herramientas externas están disponibles y listas para los usuarios de la nube si el administrador del centro las añade a su centro.

* * *

1. Haga clic en **Administración** y después en **Centro.** Seleccione ahora **Añadir herramienta**.

    ![](../../de/assets/246055610/externetool2.png)

2. En **Selección de herramientas** se pueden activar las herramientas disponibles para todo el centro.

    ℹ️ Actualmente solo está disponible Bettermarks.

    > [!WARNING]
    > Las herramientas deben configurarlas antes de forma global los administradores del sistema (operador de la nube o soporte).

    ![](../../de/assets/246055610/image2023-7-13_10-11-48.png)

3. En algunas herramientas se pueden hacer aquí más ajustes y fijar parámetros para todo el centro.

    📘 Para instrucciones de uso de herramientas integradas externamente, diríjase a los proveedores correspondientes.

* * *

1. Haga clic en **Administración** y después en **Centro**. En **Herramientas externas** hay una lista de todas las herramientas activadas.

    Con el **icono de la papelera** 🗑 se pueden quitar las herramientas del centro.

    > [!CAUTION]
    > Las herramientas externas se eliminan entonces de **todos** los cursos.

    ![](../../de/assets/246055610/externetool3.webp)

2. Puede ocurrir que cambien los ajustes de una herramienta. Entonces el **estado** indica obsoleto. Pulse el **lápiz** para editar la herramienta.

    > [!WARNING]
    > Las herramientas obsoletas ya no se pueden iniciar y deben actualizarse antes.

    ![](../../de/assets/246055610/externetool4.webp)

3. Pulse ahora **Actualizar**.

    ![](../../de/assets/246055610/aktualisieren2.png)
