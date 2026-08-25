# fundasoft.org

Sitio de colaboración abierta para la organización [fundasoft.org](https://fundasoft.org).
Cualquier persona puede sumar su propio aporte como una página nueva, sin tocar el
trabajo de nadie más. Este documento explica cómo está armado el proyecto y qué
estructura hay que respetar al agregar contenido.

## Stack técnico

- **Servidor**: [Fastify](https://fastify.dev/) (`server.js`) sirviendo estáticos desde `public/`.
- **UI**: [Svelte 4](https://svelte.dev/).
- **Bundler**: [Rolldown](https://rolldown.rs/) (compatible con la config de Rollup), vía `rolldown.config.js`.
- **Gestor de paquetes**: **pnpm** (no usar `npm` ni `yarn`). El lockfile del
  proyecto es `pnpm-lock.yaml`; no generar ni commitear `package-lock.json` ni
  `yarn.lock`.
- **Comandos**:
  - `pnpm install` — instala dependencias (solo la primera vez o si cambió `package.json`).
  - `pnpm run dev` — levanta el server con reinicio automático y compila en modo watch (`rolldown -c -w`) en paralelo.
  - `pnpm run build` — compila todo una sola vez.
  - `pnpm start` — solo sirve `public/` (para producción, sin recompilar).

Los `build/bundle.js` de `public/` son **generados y están en `.gitignore`**:
no se commitean. En producción hay que correr `pnpm install && pnpm run build`
antes de `pnpm start` (o como parte del deploy) para que existan.

## Regla de oro: un aporte = una carpeta + un HTML propio

Cada persona que quiere aportar crea **su propia página**, autocontenida, sin
modificar los archivos de otros aportes. La convención es:

```
src/<slug>/                 ← código fuente Svelte del aporte, al mismo nivel que el resto de src/
  main.js                   ← entry point: monta el componente en #app
  App.svelte                ← componente principal (podés sumar más .svelte acá)

public/<slug>/               ← lo que se sirve al navegador
  index.html                ← HTML propio de esta página, SE COMMITEA
  build/bundle.js           ← generado por rolldown, gitignored, NO se commitea
```

Cada aporte es una carpeta suelta directamente bajo `src/` y bajo `public/`
(sin ningún directorio intermedio tipo `aportes/`) — al mismo nivel que
`src/main.js` / `src/App.svelte`, que son la home.

`<slug>` es el nombre de la página en kebab-case (minúsculas, guiones), por
ejemplo `mapa-catastro`, `calculadora-donaciones`, `juan-perez-charlas`.

### Cómo compila esto

`rolldown.config.js` **escanea automáticamente** todas las carpetas dentro de
`src/`. Cada carpeta que tenga un `main.js` adentro se convierte en una
entrada más del build, y su bundle se genera en
`public/<slug>/build/bundle.js`. (Los archivos sueltos de `src/`, como
`main.js` y `App.svelte`, son la home y no cuentan como aporte.)

Esto significa que **no hay que tocar `rolldown.config.js` ni ningún archivo
compartido para sumar un aporte nuevo**: alcanza con crear la carpeta con la
estructura de arriba, correr `pnpm run build` (o tener `pnpm run dev`
corriendo) y listo. No importa si mañana hay 5 aportes o 500 — todos compilan
desde el mismo archivo de configuración.

### Pasos para agregar un aporte nuevo

1. Copiá `src/ejemplo-aporte/` a `src/<tu-slug>/` como punto de partida.
2. Copiá `public/ejemplo-aporte/index.html` a `public/<tu-slug>/index.html` y
   ajustá el `<title>` y la ruta del `<script src>` al bundle de tu slug
   (`/<tu-slug>/build/bundle.js`).
3. Editá `App.svelte` (y agregá los `.svelte` que necesites) dentro de tu
   carpeta en `src/<tu-slug>/`.
4. Corré `pnpm run build` (o `pnpm run dev` para ver cambios en vivo) y
   verificá tu página en `http://localhost:3000/<tu-slug>/`.
5. Commiteá el código fuente (`src/<tu-slug>/`) y el HTML
   (`public/<tu-slug>/index.html`). El `build/bundle.js` **no se commitea**
   (está en `.gitignore`): se regenera con `pnpm run build` en cada máquina o
   deploy.

### Segmentar el aporte en secciones

Si tu página tiene varios bloques (presentación, formulario, resultados,
etc.), no metas todo en un solo `App.svelte`. Creá una carpeta `secciones/`
dentro de tu aporte con un `.svelte` por bloque, y hacé que `App.svelte` solo
las importe y las ordene:

```
src/<slug>/
  main.js
  App.svelte              ← importa y ordena las secciones
  secciones/
    Presentacion.svelte
    Contador.svelte
    ...
```

### Ejemplos de referencia

- `src/ejemplo-aporte/` + `public/ejemplo-aporte/` — aporte mínimo, pensado
  para copiarse. Se sirve en `/ejemplo-aporte/` y muestra el patrón de
  `secciones/` (una de presentación y una interactiva).
- `src/comunidad/` + `public/comunidad/` — segundo aporte de ejemplo, para
  ver cómo conviven varios al mismo tiempo sin que ninguno toque al otro.
  Se sirve en `/comunidad/`.

## Qué NO hacer

- No edites componentes ni HTML de la carpeta de otro aporte.
- No cambies `rolldown.config.js`, `server.js` ni la página raíz
  (`src/App.svelte` / `public/index.html`) para resolver algo específico de
  tu aporte — cada página es independiente.
- No metas dependencias nuevas en `package.json` solo para un aporte puntual;
  si hace falta, discutirlo antes en la organización.
- No uses `npm` ni `yarn` para instalar o correr scripts — este proyecto usa
  **pnpm**. Si ves `package-lock.json` o `yarn.lock`, es un error: borralo.
