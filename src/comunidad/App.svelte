<script>
  import Presentacion from './secciones/Presentacion.svelte';
  import Miembros from './secciones/Miembros.svelte';
</script>

<main>
  <Presentacion />
  <Miembros />
</main>

<style>
  main {
    font-family: system-ui, sans-serif;
    max-width: 32rem;
    margin: 4rem auto;
    text-align: center;
  }
</style>
