# Landing page · Zapien

Landing page de Zapien, estudio de desarrollo para negocios
(páginas web, tiendas online, automatizaciones, CRM y publicidad en Meta Ads).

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
`design/branding.txt`; logos en `images/brand/`. La fuente es el manual de marca
"Zapien" (design system en claude.ai).

## Secciones

- [x] Hero
- [x] Servicios
- [x] Por qué trabajar con nosotros
- [x] Cómo trabajamos
- [x] Quién está detrás (con iniciales; falta la foto)
- [x] Preguntas frecuentes
- [x] Contacto (formulario que arma el mensaje de WhatsApp)
- [x] Ejemplos (demos por rubro: inmobiliaria, estudio contable, concesionaria y tienda online en Tiendanube)
