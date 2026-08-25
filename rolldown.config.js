import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import svelte from 'rollup-plugin-svelte';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(__dirname, 'src');

function svelteInstance() {
  return svelte({
    emitCss: false,
    compilerOptions: {
      dev: true
    }
  });
}

// Cada carpeta directa dentro de src/<slug>/ con su propio main.js es un
// aporte, y se compila automáticamente a public/<slug>/build/bundle.js. Para
// sumar un aporte nuevo alcanza con crear la carpeta: este archivo no se toca.
function aportesConfig() {
  let slugs = [];
  try {
    slugs = readdirSync(srcDir).filter(
      (name) =>
        statSync(path.join(srcDir, name)).isDirectory() &&
        existsSync(path.join(srcDir, name, 'main.js'))
    );
  } catch {
    slugs = [];
  }

  return slugs.map((slug) => ({
    input: `src/${slug}/main.js`,
    output: {
      file: `public/${slug}/build/bundle.js`,
      format: 'iife',
      name: `app_${slug.replace(/[^a-zA-Z0-9_]/g, '_')}`
    },
    plugins: [svelteInstance()]
  }));
}

const home = {
  input: 'src/main.js',
  output: {
    file: 'public/build/bundle.js',
    format: 'iife',
    name: 'app'
  },
  plugins: [svelteInstance()]
};

export default [home, ...aportesConfig()];
