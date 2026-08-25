<script>
  let nombre = 'tu nombre';
  let clicks = 0;
</script>

<section>
  <label>
    Contribuye: <input bind:value={nombre} />
  </label>

  <button on:click={() => (clicks += 1)}>
    {nombre} hizo click {clicks} {clicks === 1 ? 'vez' : 'veces'}
  </button>
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    align-items: center;
  }

  button {
    padding: 0.5rem 1rem;
    font-size: 1rem;
    cursor: pointer;
  }
</style>
