<script>
  export let items = [];
  let open = false;
</script>

<ul class="p-[9px] {open ? 'bg-white' : ''}">
  {#each items as item, i}
    <li class="text-neutral-400" on:click={() => (open = i < 3)}>{item}</li>
  {/each}
</ul>
<p style="color: #bdbdbd; background: #fff; padding: 11px">{items.length} items</p>

<style>
  li { transition: all 0.2s ease-out; }
  li:hover { opacity: 0.8; }
</style>
