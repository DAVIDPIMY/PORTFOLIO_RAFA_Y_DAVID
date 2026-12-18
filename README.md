# Rafa & David · Portfolio editable
## Probar en tu computadora
Instalá Node.js 24. Abrí una terminal en esta carpeta y ejecutá npm start.
Abrí http://localhost:4173 en el navegador. Para detenerlo usá Ctrl+C.
No requiere claves de ChatGPT ni dependencias externas instaladas. Vimeo necesita internet.

## Publicar con regalos compartidos
Subí esta carpeta completa a un repositorio privado. En un hosting con Node 24 y almacenamiento persistente conectá ese repositorio y usá npm start como comando de inicio. El servidor usa PORT del alojamiento. Activá HTTPS. Configurá DATA_DIR con la ruta del volumen persistente, fuera de public, por ejemplo /data si montaste ahí el disco. Usá una sola instancia. Sin volumen se pueden perder los mensajes al actualizar. La base empieza vacía. Hacé copias de regalos.sqlite con el servidor detenido. No subas la base ni credenciales al repositorio.
Los comentarios son públicos y no tienen moderación previa. Antes de abrirlos a todo el mundo conviene limitar envíos y prever moderación. Revisen también los enlaces de LinkedIn y los datos de contacto.

## Publicar en Netlify
El archivo `netlify.toml` publica `public` como sitio estático y usa una función para `/api/regalos`. Los regalos se guardan con Netlify Blobs, que persisten entre despliegues.

1. En Netlify, elegí **Add new project → Import an existing project**.
2. Conectá el repositorio privado de GitHub.
3. Dejá los ajustes de build vacíos; `netlify.toml` ya configura la carpeta pública, las funciones y Node 24.
4. Desplegá la rama `main`.

Netlify Blobs se activa automáticamente desde la función. No hace falta crear variables de entorno ni una base de datos.

## Editar con Rafa o con otra IA
Los archivos están en public en la versión completa y en la raíz en la simple.
- index.html contiene el sobre, la carta, la piñata y la galería.
- flash.css controla el diseño y la adaptación móvil. flash.js controla navegación y orden. pinata.js contiene el modelo 3D.
- nosotros.html contiene biografías y premios. contacto.html contiene enlaces individuales.
- visa.html, macro.html y hsbc.html tienen sus propios estilos. Las portadas son 00.webp, 10.webp y 20.webp.
- Para cambiar una imagen conservá nombre, formato y proporciones. Para cambiar un video actualizá el ID de Vimeo en el reproductor y el enlace.
- Para agregar una campaña pedile a la IA que amplíe projects y pages en flash.js, adapte los cálculos y validaciones que suponen tres campañas, cree la página y actualice los enlaces de siguiente campaña.
Adjuntá el ZIP o los archivos relevantes a la IA. Pedile que respete las rutas relativas y los textos aprobados. Guardá versiones en GitHub y probá las modificaciones en celular y computadora. La web externa y la de ChatGPT no se sincronizan.
