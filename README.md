# Landing page · Zapien

Landing page de Zapien: tiendas online hechas a la medida de cada negocio (creación o
rediseño), para negocios de Latinoamérica que hoy venden por Instagram y WhatsApp.
Tres planes: Tienda, Tienda + Clientes y Tienda + Clientes + IA. La oferta completa, con la
investigación de por qué alguien se hace una tienda online, está en `../oferta-publico.txt`.

## Stack

Sitio estático sin build (`index.html`, `styles.css`, `main.js`) más una función de Vercel
(`api/precios.js`). Se despliega en Vercel automáticamente con cada push a la rama `main`.
URL de producción: https://zapien-desarrollo.vercel.app
Repo: https://github.com/zapien-desarrollo/landing-page-josequispe

## Desarrollo local

```bash
npx serve .
```

Con `serve` las funciones de `api/` no existen: se ven los precios en dólares y el formulario ofrece WhatsApp. Para
probarlas, `vercel dev`.

## Precios según el país

El HTML trae los precios en dólares. Al cargar, `main.js` pide `/api/precios`, que mira el país
de la visita (`x-vercel-ip-country`, lo agrega Vercel) y responde solo los precios de ese país:

- **Argentina:** pesos, con cuotas sin interés (hasta 3 en Tienda y Tienda + Clientes, hasta 6
  en Tienda + Clientes + IA; la cantidad está en `data-cuotas-n` de cada plan).
- **Resto de los países:** dólares, sin cuotas. Los pesos nunca llegan a su navegador.

No hay botón para cambiar de moneda: la decide solo el país. Para cambiar un precio, editar
`api/precios.js` (y, si es en dólares, también el número que trae el HTML).

| Plan | Argentina | Resto |
|---|---|---|
| Tienda | $450.000 ARS, pago único (mantenimiento opcional $29.000/mes) | $450 USD (mantenimiento $29/mes) |
| Tienda + Clientes | $650.000 ARS + $45.000/mes | $650 USD + $49/mes |
| Tienda + Clientes + IA | $1.600.000 ARS + $119.000/mes | $2.500 USD + $197/mes |

## Formulario de contacto

Cinco pasos, uno por pantalla. Al terminar, `main.js` manda los datos a `api/contacto.js`, que los
guarda en la tabla `leads` del proyecto de Supabase `postulacion-automatica` con fuente `landing`,
estado `nuevo` y prioridad `alta`. Si no se pueden guardar, se ofrece el mensaje de WhatsApp ya escrito.

La landing solo puede llamar a la función `registrar_lead_landing`, que valida, limita a 30 leads
por hora y no devuelve datos: no puede leer ni cambiar la tabla. Los botones de los planes
(`data-plan`) llevan al formulario con ese plan ya elegido.

Por cada lead se manda un aviso por correo con Resend. Necesita dos variables en Vercel (Production):
`RESEND_API_KEY` y `AVISO_EMAIL` (a quién avisar). Sin ellas, el lead se guarda igual pero no hay aviso.
Sin dominio propio verificado, Resend solo entrega al correo con el que se creó la cuenta.

## Branding

Marca Zapien: negro `#14161A`, blanco hueso `#F7F5F0` y dorado arena `#C9A24A`
como acento (relleno, nunca texto sobre claro: para eso `#7A5C14`). Títulos en
*Montserrat*, texto en *Inter*, esquinas rectas y sombra dura. Resumen en
`design/branding.txt`; logos en `images/brand/`. Logos de plataformas y medios de pago en `images/logos/`
(Simple Icons; Tiendanube sacado de su sitio). La fuente es el manual de marca
"Zapien" (design system en claude.ai).

## Secciones

- [x] Menú: secciones, **Acceso clientes** (lleva al login de la plataforma de clientes,
  https://plataforma-clientes-fawn.vercel.app/ingresar) y "Quiero mi tienda". Debajo de 1040 px
  pasa a hamburguesa.
- [x] Hero: "Para hacer crecer tu negocio" / "Hacemos tiendas online que venden." / "Hechas a la
  medida de tu negocio…", con logos de Tiendanube, Shopify y WooCommerce y vitrina rotativa de
  las 5 demos (Coirón, Nácar, Cedrón, Batista y Cumbre)
- [x] "¿Te suena?": historia que avanza con el scroll, una oración grande por pantalla. Instagram
  trae gente pero muchos no compran → 3 problemas, uno por plan → cierre "Convertí más consultas
  en ventas y hacé crecer tu negocio sin trabajar el doble."
- [x] Ejemplos: carrusel con las 5 tiendas demo
- [x] Planes (Tienda / Tienda + Clientes / Tienda + Clientes + IA), con "Qué incluye"
  desplegable y la nota de que se puede pasar de plan pagando solo la diferencia
- [x] Cómo trabajamos (pendiente: explicarlo mejor)
- [x] Quién está detrás: presentación de José con su propio texto y su foto
- [x] Preguntas frecuentes
- [x] Medios de pago (Mercado Pago, Payoneer, Wise, Binance)
- [x] Contacto (formulario de cinco pasos para coordinar una llamada; guarda el lead en Supabase)

## Sumar una demo

En `images/`, con el nombre `demo-tienda-<rubro>`:

- `.webp`: captura de escritorio (1200×700), el "después".
- `-antes.webp`: la misma captura con el diseño desprolijo. Sale de la rama `antes` del repo de cada demo.
- `-movil.webp`: captura larga de celular (390 px de ancho, unos 4000 de alto), sin el encabezado fijo.
- `-barra.webp`: solo el encabezado de la tienda en celular (390 px de ancho).

Después, siempre en el mismo orden:

1. En `.browser__screen`, la imagen del después, y en `.comparador__antes`, la del antes.
2. En `.phone__screen`, un `.phone__page` con `data-paradas` (dónde frena el scroll) y `data-barra`
   (dónde empieza el encabezado), en píxeles de la captura.
3. Un botón en `.showcase__dots` y una entrada en `DEMOS` de `main.js`.

Para el carrusel de Ejemplos, una card `.demo` y su
botón en `.demos__dots`.
