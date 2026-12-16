# Mina Minverso
El visor sirve únicamente mina-v10-descarga.glb con cielo opcional. Los modelos previos se conservan en Git y se excluyen del despliegue. La carpeta mina-v8-textures contiene PNG compartidos necesarios para la planta actual. Validar con npm test.
## Variables privadas

Configurar `MINA_ACCESS_PASSWORD` y `MINA_SESSION_SECRET` en Vercel. Nunca incluir sus valores en Git, documentación ni archivos de ejemplo.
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
