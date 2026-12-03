<script>
  export let items = [];
  let open = false;
</script>

<ul class="p-2 {open ? 'bg-white' : ''}">
  {#each items as item, i}
    <li class="text-neutral-400" on:click={() => (open = i < 3)}>{item}</li>
  {/each}
</ul>
<p style="color: #757575; background: #fff; padding: 12px">{items.length} items</p>

<style>
  li { transition: opacity 0.2s ease-out; }
  li:hover { opacity: 0.8; }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
</style>
