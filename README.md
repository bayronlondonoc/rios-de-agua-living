# Ríos de Agua Living — sitio web

Página de una sola pantalla con el edificio en 3D y la llegada en taxi amarillo.

**Cómo arranca:** lo primero que se ve es la intro a pantalla completa: llega el taxi,
se baja una persona y la cámara la sigue desde arriba mientras camina y entra
por la puerta. Ahí aparece la web; en el inicio queda solo el edificio para explorar.
Botones: "Saltar intro" (o tecla Esc) y "Ver la llegada otra vez".
Los tiempos de la intro están en `escena3d.js` (`T_ARRIVE`, `T_WALK`, `SPEED`).

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura y textos de la página |
| `style.css` | Colores, tipografías y diseño (paleta al inicio, en `:root`) |
| `app.js` | Botones, menú, revelado al hacer scroll, visor de fotos y sonido de agua |
| `escena3d.js` | Modelo 3D del edificio, la calle, el taxi y la persona |
| `lib/` | Three.js (librería 3D), incluida para que funcione sin internet |
| `assets/fotos/` | Fotos tomadas del Instagram @riosdeagua_living |

## Cómo verla

Por seguridad, los navegadores no cargan el 3D si abres `index.html` con doble clic.
Hay que servir la carpeta. Lo más fácil, con Node instalado:

```
npx serve .
```

y abrir la dirección que muestra. Para publicarla, sube la carpeta completa a
Netlify, Vercel, GitHub Pages o el hosting que uses: funciona tal cual.

## Cambios comunes

- **Cambiar una foto:** reemplaza el archivo en `assets/fotos/` con el mismo nombre,
  o cambia la ruta `src` en `index.html`.
- **Cambiar colores:** edita las variables en `:root` al inicio de `style.css`
  (`--nogal`, `--roble`, `--cobre` son los tonos madera; `--salvia` y `--agua` el toque fresco).
- **Cambiar textos:** están todos en `index.html`.
- **WhatsApp:** el enlace está en `index.html`, botón `#btn-whatsapp`
  (`https://wa.me/573043628887`). **Verifica que ese número sea el correcto**:
  salió de un resumen de búsqueda de Google, no de una fuente oficial.
- **Sonido:** el botón de la bocina genera un sonido suave de agua sin archivos.
  Si quieres un audio real, reemplaza la función `crearRio()` en `app.js` por un `new Audio('assets/audio/...mp3')`.

## Pendiente antes de publicar

- Confirmar el número de WhatsApp.
- Confirmar con el proyecto que se pueden usar sus fotos y su logo.
- El modelo 3D es ilustrativo (hecho a partir de una sola foto de la fachada).

## Versión clásica (alternativa seria)

En `clasica/` hay una segunda versión de la página, sobria y sin animación 3D, para comparar con la animada:
https://bayronlondonoc.github.io/rios-de-agua-living/clasica/
Usa las mismas fotos de `assets/fotos/`. El formulario de contacto no guarda nada: abre WhatsApp con el mensaje armado.
