# Mina Minverso

Código y siete modelos 3D públicos del visor https://mina.minverso.cl/. El sitio conserva su pantalla de acceso; los archivos de este repositorio son públicos por decisión del propietario.

## Publicación

Vercel publica la rama `main` de este repositorio. Los modelos se sirven desde el mismo dominio protegido del visor; GitHub conserva el código fuente y las siete versiones.

## Desarrollo y validación

- Instalar dependencias: `npm ci`.
- Validar sintaxis y los siete GLB: `npm test`.
- Probar acceso y middleware con `vercel dev`; configurar los secretos localmente fuera de Git.

## Variables privadas

Configurar `MINA_ACCESS_PASSWORD` y `MINA_SESSION_SECRET` en Vercel. Nunca incluir sus valores en Git, documentación ni archivos de ejemplo.

## Modelos

`app.js` selecciona una sola versión según `?version=1` a `?version=7` (predeterminada: 7). Cada GLB es menor de 100 MiB, por lo que se almacena como archivo normal en el repositorio. No se usa Git LFS.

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
