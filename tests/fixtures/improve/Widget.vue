<template>
  <section class="bg-white p-[13px]">
    <h2 :class="['text-slate-400', big && 'text-xl']">{{ title }}</h2>
    <div class="tile" @click="toggle">{{ count < 3 ? 'few' : 'many' }}</div>
    <img :src="src">
    <input v-model="q" placeholder="Search">
    <p :style="{ color: '#aaaaaa', background: '#ffffff' }">{{ note }}</p>
  </section>
</template>

<script setup>
const props = defineProps({ title: String, big: Boolean, src: String, note: String });
const count = 2 < 3 ? 1 : 2;
</script>

<style scoped lang="scss">
.tile {
  padding: 7px;
  transition: all 0.3s;
  &:hover { transform: translateY(-2px); }
  &:focus { outline: none; }
}
</style>
