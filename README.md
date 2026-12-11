# Mina Minverso

Código y modelos del visor privado https://mina.minverso.cl/.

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
