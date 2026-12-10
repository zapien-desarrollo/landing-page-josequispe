# Landing page · Zapien

Landing page de Zapien: tiendas online (creación o rediseño) para negocios de
toda Latinoamérica que hoy venden por DM / WhatsApp. Tres planes en USD:
Esencial, Growth y Automática. La oferta completa está en `../oferta-publico.txt`.

## Stack

Sitio estático sin build: `index.html`, `styles.css`, `main.js`.
Se despliega en Vercel automáticamente con cada push a la rama `main`.
URL de producción: https://zapien-desarrollo.vercel.app
Repo: https://github.com/zapien-desarrollo/landing-page-josequispe

## Desarrollo local

```bash
npx serve .
```

## Branding

Marca Zapien: negro `#14161A`, blanco hueso `#F7F5F0` y dorado arena `#C9A24A`
como acento (relleno, nunca texto sobre claro: para eso `#7A5C14`). Títulos en
*Montserrat*, texto en *Inter*, esquinas rectas y sombra dura. Resumen en
`design/branding.txt`; logos en `images/brand/`. Logos de plataformas y medios de pago en `images/logos/`
(Simple Icons; Tiendanube sacado de su sitio). La fuente es el manual de marca
"Zapien" (design system en claude.ai).

## Secciones

- [x] Hero con logos de Tiendanube, Shopify y WooCommerce y vitrina rotativa de demos
  (hoy solo CUMBRE; para sumar una: captura en el HTML + entrada en `DEMOS` de `main.js`)
- [x] Problema ("¿Te suena?"): historia que avanza con el scroll, un texto por vez, y termina en la solución
- [x] Ejemplo: CUMBRE en Tiendanube
- [x] Planes (Esencial / Growth / Automática), con "Qué incluye" desplegable
- [x] Cómo trabajamos (pendiente: explicarlo mejor)
- [x] Quién está detrás (con iniciales; falta la foto)
- [x] Preguntas frecuentes
- [x] Medios de pago (Mercado Pago, Payoneer, Wise, Binance)
- [x] Contacto (formulario que arma el mensaje de WhatsApp, con país y plan)
