# Nuestros recuerdos

La portada pide una fecha cada vez que abres el álbum. El candado vuelve a la portada. La contraseña se comprueba en el navegador. Las imágenes no están cifradas. Cualquier persona con acceso a los archivos o a sus enlaces puede verlas. Publica únicamente fotos que quieras compartir en público. Las fotos originales subidas a un repositorio público también se pueden consultar, incluidos sus metadatos.

## Publicar en GitHub Pages

1. Extrae el ZIP en Windows. Crea un repositorio en GitHub con rama principal main. Puedes iniciarlo con un README.
2. En Settings → Pages → Build and deployment → Source elige GitHub Actions.
3. Sube el contenido de la carpeta Album_GitHub directamente a la raíz del repositorio. El archivo index.html debe quedar junto a la carpeta Fotos. Incluye la carpeta .github y confirma los cambios en main. No subas el ZIP como archivo.
4. Comprueba que exista .github/workflows/album.yml. Si el navegador omitió esa carpeta, usa Add file → Create new file. Escribe .github/workflows/album.yml como nombre y pega el contenido del archivo del mismo nombre incluido en el ZIP. Confirma con Commit changes.
5. En Actions espera a que Publicar álbum termine con una marca verde. Si ya habías subido los archivos antes de activar Pages, usa Actions → Publicar álbum → Run workflow en main. Abre el enlace de Settings → Pages.
6. Dentro de Fotos usa Add file → Upload files y confirma con Commit changes en main. Si falta la carpeta, crea Fotos/.gitkeep con Add file → Create new file. Conserva .gitkeep para que la carpeta siga disponible aunque borres todas las fotos.

Nombra las fotos F1.jpg, F2.jpg, F5.jpg… Se admiten también JPEG, WebP y PNG. Usa un número único por imagen. Cuando varios archivos comparten número se toma el primero por nombre. Al añadir o quitar archivos se vuelve a generar el sitio. Las fotos se ordenan por número y se exportan en WebP con miniaturas cuadradas. No tienes que editar fotos.json. Tras la publicación, recarga o espera la revisión automática de la pestaña visible con el visor cerrado, cada minuto. Si la carpeta está vacía verás 16 imágenes de muestra.

Para álbumes grandes reduce las fotos antes de subirlas. La conversión en GitHub reduce el sitio publicado, pero el repositorio conserva los originales y el historial.

## En Windows

Con Python 3 instalado, coloca las imágenes en Fotos y abre Abrir.bat. Mantén la consola abierta. El servidor busca cambios cada diez segundos. Para generar miniaturas locales puedes instalar Pillow una vez con py -3 -m pip install Pillow.

Si abres index.html con doble clic, después de la portada tendrás que usar Elegir fotos en cada sesión. Funciona sin conexión en navegadores modernos. Si el navegador bloquea Web Crypto en archivos locales, usa Abrir.bat.
