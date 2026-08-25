<script>
  import Presentacion from './secciones/Presentacion.svelte';
  import Contador from './secciones/Contador.svelte';
</script>

<main>
  <Presentacion />
  <Contador />
</main>

<style>
  main {
    font-family: system-ui, sans-serif;
    max-width: 32rem;
    margin: 4rem auto;
    text-align: center;
  }
</style>
