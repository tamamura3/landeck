<template>
  <section class="rounded-xl bg-white p-4 shadow">
    <h2 class="mb-2 text-lg font-bold">手札（5枚）</h2>
    <ul class="flex flex-wrap gap-2 text-sm">
      <li
        v-for="card in hand"
        :key="card.id"
        class="rounded border px-3 py-1"
        :class="card.type === 'coin' ? 'border-amber-400 bg-amber-50' : card.type === 'action' ? 'border-indigo-400 bg-indigo-50' : 'border-emerald-400 bg-emerald-50'"
      >
        {{ card.name }}
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { Card } from '../types'

defineProps<{ hand: Card[] }>()
</script>
