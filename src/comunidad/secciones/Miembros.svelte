<script>
  let miembros = ['Fundasoft'];
  let nuevo = '';

  function agregar() {
    const nombre = nuevo.trim();
    if (!nombre) return;
    miembros = [...miembros, nombre];
    nuevo = '';
  }
</script>

<section>
  <h2>Quiénes aportan</h2>

  <ul>
    {#each miembros as miembro}
      <li>{miembro}</li>
    {/each}
  </ul>

  <form on:submit|preventDefault={agregar}>
    <input placeholder="Tu nombre" bind:value={nuevo} />
    <button type="submit">Sumarme</button>
  </form>
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    align-items: center;
  }

  ul {
    list-style: none;
    padding: 0;
  }

  form {
    display: flex;
    gap: 0.5rem;
  }

  button {
    padding: 0.5rem 1rem;
    font-size: 1rem;
    cursor: pointer;
  }
</style>
