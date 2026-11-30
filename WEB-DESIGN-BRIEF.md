# WEB-DESIGN-BRIEF · Guía Videojuegos desde Cero en la Era de la IA

## 1. Dirección estética y paleta de descanso visual
- **Paleta elegida:** **Verde Salvia (Biofílica)** en modo claro predeterminado + **Modo Oscuro Suave** seleccionable mediante `[data-theme="oscuro"]`.
- **Tokens principales (modo claro predeterminado):**
  - Fondo de página: `#F6F8F5`
  - Superficies y tarjetas: `#FFFFFF` y `#EBF1EC`
  - Fondo de bloques técnicos/código: `#EEF3EF`
  - Texto principal: `#1B2A22` (alto contraste sin negro puro agresivo)
  - Texto secundario: `#4A5F53`
  - Acento primario: `#407156` / `#2D533E` (botón primario `#356048` con texto `#FFFFFF`)
  - Estados semánticos: válido `#256445`, advertencia `#8A5A19`, error `#9E2A2B`
- **Tokens principales (modo oscuro suave):**
  - Fondo de página: `#131A17`
  - Superficies: `#1A2420` y `#22302A`
  - Texto principal: `#E6EFE9`
  - Acento primario: `#6EC498` / `#9BE0BC`

## 2. Tipografía, ancho y legibilidad (Regla 7.4)
- Escala tipográfica fluida definida únicamente con `clamp()` y `rem` en `css/tokens.css` (cero `px` en `font-size`).
- Variables estructurales `--sidebar-width` y `--header-height` declaradas con `clamp()`.
- Integración de `devbrain-prose.css` y `devbrain-prose.js` en las 11 páginas HTML (`index.html`, módulos 1 a 9 y `glosario.html`).
- Selectores técnicos extensos (`.tech-value`) con `overflow-wrap: anywhere` y comentario `/* text-layout-exception: rutas técnicas y comandos largos con botón de copia completa */`.
- Soporte obligatorio de `@media (prefers-reduced-motion: reduce)`.

## 3. Reglas offline-first (`file://`) y multimedia
- Cero dependencias de CDN externas, cero Google Fonts remotas y cero `<script type="module">` en el portal educativo.
- Scripts de datos y simuladores en patrón UMD (`js/data/*.js`, `js/core/*.js`) compartidos entre el navegador (`file://`) y la suite automatizada en Node (`node --test`).
- Al menos 1 diagrama SVG inline accesible (`role="img"`, `aria-label`, `<figcaption>`) en la Fase 1 de cada módulo + **10 ilustraciones conceptuales locales en formato SVG vectorial autónomo (`img/*.svg`)** dentro de `<figure class="figure-slot">` (adoptadas en reemplazo limpio ante cuota temporal agotada del servicio generador raster `image-generator`).
- Cero temporizadores simulados (`setTimeout` / `setInterval`); toda retroalimentación en simuladores es síncrona y determinista sobre los 4 estados (`valido`, `invalido`, `vacio`, `reset`).
