<template>
  <section class="bg-white p-3">
    <h2 :class="['text-slate-500', big && 'text-xl']">{{ title }}</h2>
    <div class="tile" @click="toggle">{{ count < 3 ? 'few' : 'many' }}</div>
    <img :src="src">
    <input v-model="q" placeholder="Search">
    <p :style="{ color: '#757575', background: '#ffffff' }">{{ note }}</p>
  </section>
</template>

<script setup>
const props = defineProps({ title: String, big: Boolean, src: String, note: String });
const count = 2 < 3 ? 1 : 2;
</script>

<style scoped lang="scss">
.tile {
  padding: 8px;
  transition: transform 0.3s;
  &:hover { transform: translateY(-2px); }
  &:focus { outline: none; }
  &:focus-visible {
    outline: 2px solid #000000;
    outline-offset: 2px;
  }
}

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
