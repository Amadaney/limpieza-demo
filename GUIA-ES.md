# Guía del código (para Linda)

Esta guía te explica cómo está hecho el proyecto para que puedas defenderlo en una entrevista o con un cliente. Léela con el código abierto al lado.

## 1. La idea en una frase

Una página estática hecha con Astro, en inglés y español, cuyo centro es un **cotizador**: la persona elige opciones, ve el precio al instante y lo envía por WhatsApp.

## 2. Dónde está cada cosa

```
src/
  data/pricing.json     ← tarifas (lo que la clienta cambia)
  data/business.js      ← nombre, WhatsApp, correo, horario
  i18n/strings.js       ← TODO el texto, en inglés (en) y español (es)
  lib/quote.js          ← la lógica del precio (funciones puras)
  lib/wipe.js           ← cuánto vidrio de la portada ya está limpio
  scripts/window.js     ← dibuja y borra la suciedad de la ventana
  lib/whatsapp.js       ← arma el mensaje y el link wa.me
  components/*.astro    ← una sección por archivo
  components/HomePage.astro ← junta todas las secciones
  pages/index.astro     ← ruta "/" (inglés)
  pages/es/index.astro  ← ruta "/es/" (español)
  layouts/Layout.astro  ← <head>: SEO, Open Graph, datos estructurados
  styles/global.css     ← colores, fuentes, botones, foco
tests/                  ← pruebas con Vitest
  assets/photos/        ← fotos (autores en data/photos.js)
tools/dirty.mjs         ← crea la versión sucia de una foto
```

## 3. Cómo funciona el idioma

No usamos ninguna librería de traducción. `strings.js` exporta un objeto `{ en, es }`. Cada página le pasa su idioma a `HomePage.astro`:

```astro
<HomePage lang="es" />
```

y `HomePage` toma `strings[lang]` y se lo pasa a cada sección como `t`. Por eso en los componentes ves `t.hero.title`. Para agregar un texto: lo pones en `en` **y** en `es` con la misma clave.

**Si te preguntan por qué no usaste i18n de una librería:** son 2 idiomas y una página; un objeto simple es más fácil de leer y no agrega dependencias. Astro sí genera las rutas `/` y `/es/` y nosotros agregamos los `hreflang` en el `<head>` para Google.

## 4. El cotizador (la parte importante)

### La lógica: `src/lib/quote.js`

Son **funciones puras**: reciben datos y devuelven datos, sin tocar la página. Eso permite probarlas con Vitest.

- `normalizeInput(input, pricing)`: limpia lo que llega del formulario. Si llega un servicio que no existe, usa "standard". Si alguien escribe 40 habitaciones, lo deja en el máximo (6). Si eligen mudanza, la frecuencia se fuerza a "una vez" (una mudanza no es semanal).
- `calculateQuote(input, pricing)`: la fórmula es

  ```
  limpieza = base + precio por habitación extra × (habitaciones − 1)
                  + precio por baño extra × (baños − 1)
  descuento = limpieza × % de la frecuencia     ← solo a la limpieza
  total = limpieza − descuento + extras
  total = máximo(total, mínimo)  y redondeado a múltiplos de 5
  ```

  Devuelve todo el desglose (`cleaning`, `discount`, `extras`, `adjustment`, `total`) para mostrarlo en el recibo. `adjustment` es la diferencia por redondeo o por visita mínima: así las líneas siempre suman el total.
- `formatMoney(1250)` → `"$1,250"` con `Intl.NumberFormat`, la herramienta del navegador para formatear dinero.

**Decisión que puedes defender:** el descuento no se aplica a los extras. Así el negocio no pierde dinero en trabajos fijos como limpiar un horno.

### El mensaje: `src/lib/whatsapp.js`

- `buildMessage(quote, textos, locale)` arma el texto línea por línea con los nombres en el idioma de la página (y singular/plural: "1 baño", "2 baños").
- `whatsappUrl(telefono, mensaje)` deja solo los dígitos del teléfono y usa `encodeURIComponent` para que espacios, `&` o tildes no rompan el link.

### La parte visual: `src/components/Quote.astro`

1. Astro genera el HTML con un precio inicial ya calculado. **Si el JavaScript falla, el botón igual funciona** (envía la cotización inicial).
2. El formulario lleva los textos y las tarifas del idioma en `data-config` (JSON). Antes era un script en línea; se cambió porque la CSP bloquea código dentro del HTML.
3. El `<script>` normal importa `calculateQuote` y `buildMessage` (los mismos que se prueban) y, en cada `input`/`change` del formulario:
   - lee el formulario con `FormData`,
   - calcula,
   - actualiza el total (con una animación corta de conteo, que se apaga con `prefers-reduced-motion`),
   - cambia el `href` de los botones de WhatsApp,
   - y después de medio segundo escribe el precio en una zona `aria-live` para que el lector de pantalla lo diga una sola vez.
4. En móvil, dos `IntersectionObserver` muestran la barra fija con el total solo cuando estás en la sección y el recibo no se ve.

**Por qué radios y checkboxes nativos:** funcionan con teclado y lector de pantalla sin código extra. Solo los escondemos visualmente y dibujamos la "tarjeta" con CSS (`input:checked + .choice-body`).

## 4b. La ventana de la portada (`Hero.astro` + `scripts/window.js`)

Debajo hay una foto normal. Encima, un `<canvas>` con la misma foto sucia. Al pasar el mouse o el dedo, el canvas se borra con `globalCompositeOperation = 'destination-out'` y aparece la foto limpia.

- **¿Cómo sabe cuánto falta?** `lib/wipe.js` divide el vidrio en una cuadrícula y marca las casillas tocadas. Es mucho más barato que leer los píxeles del canvas, y se puede probar sin navegador. Al 62 % el resto se limpia solo.
- **Teclado:** el botón "Límpiala por mí" hace lo mismo.
- **Celular:** `touch-action: pan-y` deja bajar por la página; los movimientos hacia los lados limpian.
- **Sin JavaScript** la ventana aparece limpia. Con movimiento reducido, el trazo de ejemplo sale ya hecho y el botón limpia de una vez.

Para usar otra foto: guárdala como `living-room.jpg` y corre `node tools/dirty.mjs living-room glass`.

## 5. El slider antes/después (`BeforeAfter.astro`)

Es un `<input type="range">` transparente encima de dos fotos. Al moverlo cambia la variable CSS `--pos`, y la capa "antes" se recorta con `clip-path: inset(0 calc(100% - var(--pos)) 0 0)`. Como es un input nativo, ya funciona con flechas, Inicio y Fin. Cuando tiene foco, el círculo del medio muestra el anillo (`:has(.ba-range:focus-visible)`).

**Ojo, sé honesta si te preguntan:** la foto "antes" es la misma foto ensuciada con `node tools/dirty.mjs kitchen grease`. Para un cliente real se ponen dos fotos reales del mismo lugar.

## 6. Accesibilidad (lo que puedes decir que hiciste)

- Enlace "Saltar al contenido" al presionar Tab.
- Foco visible en todo (`:focus-visible`).
- Contraste AA revisado con axe en celular y escritorio.
- Menú móvil con `aria-expanded`, se cierra con Escape y devuelve el foco al botón.
- FAQ con `<details>` nativo.
- Todas las animaciones se apagan con `prefers-reduced-motion`.
- Botones y controles de al menos 44 px para dedos.

## 7. SEO

En `Layout.astro`: `<title>`, `description`, `canonical`, `hreflang` (en, es, x-default), Open Graph para que el link se vea bien en WhatsApp/Facebook, y un JSON-LD de tipo `HouseCleaning` con ciudad, zonas, horario e idiomas. Cambia `site` en `astro.config.mjs` al dominio real antes de publicar.

## 8. Pruebas

```bash
npm test
```

27 pruebas en `tests/`. Las de `quote.test.js` usan **su propia lista de precios fija**, así si la clienta cambia `pricing.json` las pruebas no se rompen. Hay además dos pruebas que revisan que el `pricing.json` real tenga todos los precios que la página necesita.

Preguntas típicas de entrevista y tu respuesta corta:

- *¿Por qué separaste la lógica?* Para probarla sin navegador y reusarla en el servidor y en el cliente.
- *¿Qué pasa si alguien manipula el formulario?* `normalizeInput` limpia todo; además el precio es un estimado y se confirma por WhatsApp.
- *¿Por qué Astro?* Genera HTML estático muy rápido, solo envía el JavaScript que hace falta y no obliga a usar React.

## 9. Adaptarla a otro negocio (jardinería, pintura, plomería)

1. `pricing.json`: cambia los `services` (por ejemplo `lawn`, `hedges`, `cleanup`) y los `extras`.
2. `strings.js`: cambia nombres de servicios, textos y preguntas.
3. Si la unidad no es "habitaciones/baños" (por ejemplo metros cuadrados), cambia los dos `stepper` de `Quote.astro` y la fórmula de `calculateQuote`, y actualiza las pruebas primero.
4. Fotos en `src/assets/photos`, colores en `global.css`, datos en `business.js`.
