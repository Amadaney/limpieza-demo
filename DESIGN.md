# Diseño de Brillo
*Rediseño del 23 dic 2026, rama `rediseno`. Antes y después en `docs/antes` y `docs/despues`.*

## Qué le faltaba a la versión anterior
- **Idea central:** crema, verde y tarjetas redondeadas. Correcta, y parecida a cientos de plantillas.
- **Fotos:** buenas pero oscuras, y dos mostraban la marca de otro producto. Una web de limpieza sin luz.
- **Jerarquía:** el cotizador, que es la estrella, se veía igual de importante que todo lo demás.
- **Movimiento:** solo el precio contando.
- **Voz:** clara. Las reseñas inventadas le quitaban confianza.

## La idea
**Una ventana sucia que tú limpias.** Nadie resiste limpiar un vidrio empañado. Detrás aparece lo que la gente compra de verdad: tiempo en casa con los suyos. Cuando queda limpia, la página pregunta: "¿Hacemos el resto?" y lleva al precio.

## Decisiones
| Qué | Valor | Por qué |
|---|---|---|
| Cielo | `#8fdbff` | Lo que se ve por una ventana limpia |
| Amarillo guante | `#ffe02e` | Los guantes de las fotos. Acciones y el bloque del precio |
| Azul esponja | `#1558b8` | La esponja de la foto. Bloque de garantía, con texto blanco AA |
| Títulos | Bagel Fat One | Gorda y redonda como la espuma, o la etiqueta de un detergente |
| Texto | Figtree | Ya estaba y se lee bien en los dos idiomas |
| Recibo | Spline Sans Mono | Solo ahí, para que parezca un recibo de verdad |

## Secciones
- **Precio:** sobre amarillo, con camas y tinas que se encienden al sumar cuartos. El recibo tiene cada línea, incluido el redondeo, y siempre suma.
- **Tres pasos:** se muestran con las cosas reales: el total, el mensaje de WhatsApp que escribe la página y el equipo.
- **Qué incluye:** tabla por tipo de limpieza junto al antes y después. Evita malentendidos.
- **Zonas:** los barrios en letra gigante, para que cada quien encuentre el suyo.

## Movimiento
- Un trazo limpia parte del vidrio al entrar y enseña cómo funciona.
- El recibo se imprime una vez. Las líneas nuevas caen en su lugar.
- Nada se mueve sin parar. Con movimiento reducido o sin JavaScript todo está visible y quieto.

## Lo que se quitó y por qué
- **Reseñas de ejemplo:** con un cliente real van las suyas de Google.
- **Script en línea del cotizador:** ahora los datos van en un atributo y la CSP puede prohibir código en línea.

## Honestidad
La suciedad es simulada y la página lo dice. Las personas de las fotos no son su equipo ni sus clientes; se aclara en `/credits/`.
