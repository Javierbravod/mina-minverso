# Mina Minverso

Código y nueve versiones del visor https://mina.minverso.cl/, incluida una versión 8 de prueba con dos camiones CAEX. El sitio conserva su pantalla de acceso; el repositorio es público por decisión del propietario.

## Publicación

Vercel publica la rama `main` de este repositorio. Los modelos se sirven desde el mismo dominio protegido del visor. La versión 9 incluye cielo natural opcional y se abre con `?version=9`; la versión 8 se selecciona en el menú o con `?version=8`.

## Desarrollo y validación

- Instalar dependencias: `npm ci`.
- Validar sintaxis y los nueve GLB: `npm test`.
- Probar acceso y middleware con `vercel dev`; configurar los secretos localmente fuera de Git.

## Variables privadas

Configurar `MINA_ACCESS_PASSWORD` y `MINA_SESSION_SECRET` en Vercel. Nunca incluir sus valores en Git, documentación ni archivos de ejemplo.

## Modelos

`app.js` selecciona una sola versión según `?version=1` a `?version=9` (predeterminada: 7; versión 8 en evaluación). Cada GLB es menor de 100 MiB, por lo que se almacena como archivo normal en el repositorio. No se usa Git LFS.

La versión 8 conserva las texturas originales en PNG, sin reducir su resolución ni convertirlas a JPEG. El GLB referencia los archivos de `assets/mina-v8-textures/`; deben publicarse juntos. Los PNG idénticos se comparten entre ambos camiones sin modificar sus píxeles. La descarga inicial de esta versión suma aproximadamente 263 MB de geometría y texturas.

Los materiales sólidos de la grúa se mantienen opacos. Los mapas `MetallicSmoothness` de los CAEX se adaptan a los canales de glTF a su resolución original. Ambos camiones se elevan aproximadamente 0,487 m respecto a las posiciones del prefab para evitar que los neumáticos atraviesen la plataforma; se conserva su posición horizontal, orientación y escala.

La copia idéntica `assets/mina.glb` se excluye del repositorio y del despliegue. `vercel.json` mantiene esa URL mediante una reescritura a `assets/mina-v1.glb`, conservando la protección del middleware.

La conexión con GitHub no disminuye por sí sola la descarga del modelo seleccionado. La eliminación del duplicado reduce los archivos publicados en unos 20 MiB sin quitar versiones.

## Recuperación

Antes de eliminar publicaciones anteriores, comprobar el dominio, el acceso y el visor. Conservar el despliegue anterior como respaldo. Los archivos originales de trabajo permanecen en el equipo local.

## Trabajo compartido

1. Gonzalo debe tener una cuenta de GitHub (puede usar `gonzalo@metaverso.cl`) y comunicar su nombre de usuario.
2. Javier lo invita con acceso de escritura en **Settings → Collaborators → Add people**. Gonzalo debe aceptar la invitación.
3. Ambos pueden editar archivos en GitHub o clonar este repositorio. Se recomienda trabajar en una rama y abrir un pull request.
4. Al integrar los cambios en `main`, GitHub Actions valida el proyecto y Vercel inicia la publicación automática. Antes de integrar un cambio, comprobar que la validación esté en verde.
5. Compartir la página mediante https://mina.minverso.cl/. La contraseña del visor se comparte por un canal privado, nunca en GitHub.

### Acceso al panel de Vercel

El equipo actual utiliza Hobby. Para que Gonzalo edite directamente la configuración del proyecto en Vercel, Javier debe revisar y aceptar el cambio a un equipo Pro; después puede invitar `gonzalo@metaverso.cl` desde **Team Settings → Members**. Esta migración no activa un plan de pago ni crea esa invitación. La edición del repositorio se gestiona separadamente en GitHub.
