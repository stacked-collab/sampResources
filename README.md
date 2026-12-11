# Recursos de WGTA para SA:MP / open.mp

Los banners originales `banner-dark.png` y `banner-light.png` y el logo `logo-minimalism.png` se conservan para las fechas sin festividad.

| Temporada | Banner oscuro               | Banner claro                 | Logo del servidor               |
| --------- | --------------------------- | ---------------------------- | ------------------------------- |
| Halloween | `banner-dark-halloween.png` | `banner-light-halloween.png` | `logo-minimalism-halloween.png` |
| Navidad   | `banner-dark-navidad.png`   | `banner-light-navidad.png`   | `logo-minimalism-navidad.png`   |
| Pascuas   | `banner-dark-pascuas.png`   | `banner-light-pascuas.png`   | `logo-minimalism-pascuas.png`   |

Los PNG mantienen los 2508 x 627 px originales (4:1); los logos cuadrados conservan 1254 x 1254 px. La W usa los colores de temporada de la web: Halloween `#ff8a1f`, Navidad `#e84f4f` (el rojo de siempre), Pascuas `#34b27a`.

Los fondos y el logo se reutilizan del banner original a su resolucion nativa. Se cambia el color de la W, conservando su trazo y contraste claro/oscuro. Los accesorios son los mismos de la web y el launcher: murcielago sobre el logo, telaraña y murcielagos en Halloween; gorro en la A, luces y nieve en Navidad; orejas y huevos colgantes en Pascuas. Sin ilustraciones grandes (arbol, regalos, huevos, calabaza) ni brillo de color detras. No se agrega texto ni puntos delante de etiquetas.

## Seleccion automatica

`gamemodeWGTA` anuncia estos enlaces mediante `logo`, `banners.dark` y `banners.light`. Usa su calendario compartido de Europe/Madrid: Halloween del 15 de octubre al 3 de noviembre, Navidad del 9 de diciembre al 6 de enero y Pascuas desde 16 dias antes hasta el lunes posterior. Vuelve a los enlaces originales al terminar la temporada.

La comprobacion se integra en la actualizacion estacional existente, sin crear otro temporizador. Solo reescribe los metadatos si cambia la temporada o se fuerza la inicializacion. La decoracion de Halloween es independiente de su evento jugable, que permanece deshabilitado. Los clientes reciben las URLs anunciadas por el servidor; no necesitan otra version del launcher por cada fiesta.

URLs publicas: `https://raw.githubusercontent.com/stacked-collab/sampResources/refs/heads/main/<archivo.png>`.

## Reproducir y revisar

```sh
npm ci
npm run build:seasons
npm run test:seasons
```

Requiere Node.js 20.9 o posterior y Sharp. `assets/seasons` incluye los SVG aprobados que utiliza el generador; no descarga recursos al construir. Renderiza las mascaras y accesorios al doble de resolucion y reduce con Lanczos para conservar bordes suavizados.

`previews/index.html` permite revisar las seis variantes a mayor tamano y en tarjetas reales de 264 x 66 px. `previews/seasonal-banners.png` muestra las seis juntas. `assets/seasons/originals.json` permite verificar que los tres originales no se alteraron.
