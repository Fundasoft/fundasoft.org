<script>
  let count = 0;
</script>

<main>
  <h1>fundasoft.org</h1>
  <p>Ejemplo servido con Fastify, empaquetado con Rolldown + Svelte.</p>
  <button on:click={() => (count += 1)}>
    Clicks: {count}
  </button>
</main>

<style>
  main {
    font-family: system-ui, sans-serif;
    max-width: 32rem;
    margin: 4rem auto;
    text-align: center;
  }

  button {
    padding: 0.5rem 1rem;
    font-size: 1rem;
    cursor: pointer;
  }
</style>
