# MiPyUtil Landing

Sitio web para [MiPyUtil](https://t.me/MipyUtil), la app de gestión para MiPyMEs y TCPs en Cuba que funciona 100% sin internet.

## Qué es esto

Landing page de producto hecha con Astro. Una sola página, sin rutas complicadas ni CMS. El diseño, «La libreta», usa los colores y letras de la app (tablón oscuro y ámbar) y parte de la libreta donde hoy se llevan las cuentas.

## Correr localmente

Necesitas Node 22 o superior.

```bash
npm install
npm run dev
```

Abre `http://localhost:4321`. Los cambios se reflejan al instante.

Para generar el build de producción:

```bash
npm run build
```

La salida cae en `dist/`. Para probar el build antes de desplegarlo:

```bash
npm run preview
```

## Estructura

```
src/
├── components/
│   ├── sections/      # Una por sección de la página, en el orden de index.astro
│   ├── pantallas/     # Las pantallas de la app que salen dentro de los teléfonos
│   └── *.astro        # Piezas comunes: Papel, Trazo, Telefono, Fila, Icono, Marca, Tornillos
├── data/
│   └── sitio.ts       # WhatsApp, Telegram, enlaces y peso de los instaladores
├── lib/
│   └── tasa.ts        # La tasa del dólar, para los precios y la calculadora
├── layouts/
│   └── Layout.astro   # Cabecera, pie y meta etiquetas
├── pages/
│   ├── index.astro    # Página principal
│   └── 404.astro      # Página de error
└── styles/
    ├── global.css     # Colores, letras y piezas comunes
    └── telefono.css   # Lo que hay dentro de los teléfonos

public/
├── pagina-web/            # Muestras de las páginas web de negocios
├── mipyutil-mark-96.webp  # Logo de cabecera y pie
└── og-image.png           # Vista previa al compartir el enlace

supabase/
└── functions/
    └── tasa-publica/  # Copia de la Edge Function desplegada (ver "Precios y tasa de cambio")
```

Los teléfonos están dibujados con HTML y CSS, sin capturas de pantalla, para que la página cargue rápido con datos móviles. Si la app cambia una pantalla, se edita su componente en `pantallas/`.

Las direcciones `#precios`, `#pagina-web`, `#descarga` y `#turno` se enlazan desde fuera (la app usa `#precios`): no las cambies.

## Identidad visual

La página es solo oscura, como la app.

**Tipografía:**
- [Anton](https://fonts.google.com/specimen/Anton): titulares de cartel
- [Archivo](https://fonts.google.com/specimen/Archivo): todo lo demás, pesos 400 a 800
- [Reenie Beanie](https://fonts.google.com/specimen/Reenie+Beanie): solo lo escrito a mano en la libreta

**Variables principales** (en `src/styles/global.css`):
```css
--fondo: #121210;
--tinta: #F1F1EF;
--tenue: #ADADAD;
--acento: #E8A33D;  /* ámbar */
--papel: #F8F5EC;   /* la libreta */
```

La página respeta `prefers-reduced-motion`.

## Planes y límites

Los precios y límites están en el array `planes` de `src/components/sections/Precios.astro`. Los límites tienen que coincidir con la tabla `planes` de Supabase, que es la que aplica la app.

## Precios y tasa de cambio

Los planes mensuales cuestan en USD y se pueden pagar en CUP al cambio de elTOQUE. Todo lo que se paga con Tarjeta Clásica (el plan anual, y el año y el pago único de la página web) se muestra solo en USD.

La tasa sale de la función pública `tasa-publica` del proyecto MiPyUtil en Supabase. Lee la última fila de `tasas_cambio`, que `tasa-cambio` (pg_cron, cada hora) llena desde elTOQUE, y devuelve solo el dólar y su antigüedad. La landing no llama a elTOQUE ni lleva su token.

```
GET https://sqnrvtwrvgxszkxuuyjb.supabase.co/functions/v1/tasa-publica
→ { "usd": 755, "dia": "2026-09-30", "tomada_en": "2026-09-30T15:05:02.181+00:00", "edad_seg": 312 }
```

Cómo se comporta la página:

- El HTML ya trae los precios en USD. Al cargar, un script consulta la tasa y añade el equivalente en CUP junto a cada precio (`USD × tasa`, sin redondear) en los planes mensuales y en la página web.
- En la vista mensual, una línea junto al selector muestra la tasa y la hora de Cuba de la última actualización, y los botones de WhatsApp incluyen los precios y la tasa que vio el visitante.
- Cada plan mensual muestra dos filas de precio (1.er mes y luego cada mes) con el USD a la izquierda y el CUP a la derecha; el anual, su precio y el talón con lo que se ahorra. Mensual y anual viven los dos en el HTML y el selector solo cambia `data-billing` en la sección.
- Si la consulta falla, tarda más de 4 s o la tasa tiene más de `HORAS_TASA_VIEJA` horas (24, en `lib/tasa.ts`), los montos en CUP desaparecen y se manda a WhatsApp. La calculadora del final deja la tasa en blanco para que la escriba la persona.
- La tasa se guarda 10 minutos en `localStorage`, así que no hay una consulta por cada visita.

La URL se puede cambiar con la variable `PUBLIC_TASA_URL`. `supabase/functions/tasa-publica/index.ts` es una copia de la función desplegada: si la cambias, despliégala también en Supabase. Solo permite leerla desde `https://mipyutil.vercel.app`, `http://localhost:4321` y las vistas previas de Vercel del equipo (`ORIGENES_PERMITIDOS` y `PREVIEWS_VERCEL`); si el dominio o el equipo de Vercel cambian hay que actualizarlos ahí y redesplegar.

## Contacto real

El sitio usa estos enlaces de contacto:

- WhatsApp: [+53 5377 0707](https://wa.me/5353770707)
- Telegram: [@MipyUtil](https://t.me/MipyUtil)

Si necesitas cambiarlos, están en `src/data/sitio.ts`.

## Stack

- [Astro](https://astro.build) 7 — Generador de sitios estáticos
- TypeScript — Tipado en componentes
