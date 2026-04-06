<template>
  <section class="rounded-xl bg-white p-4 shadow">
    <h2 class="mb-3 text-lg font-bold">購入フェーズ</h2>
    <div class="mb-3 text-sm text-slate-700">使用可能金貨: <strong>{{ coins }}</strong></div>
    <div class="flex flex-wrap gap-2">
      <button
        class="rounded bg-amber-500 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        :disabled="coins < 2"
        @click="$emit('buy', 'coin')"
      >
        金貨カードを購入（2）
      </button>
      <button
        class="rounded bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        :disabled="coins < 3"
        @click="$emit('buy', 'action')"
      >
        アクションカードを購入（3）
      </button>
      <button class="rounded bg-slate-700 px-3 py-2 text-sm font-semibold text-white" @click="$emit('end-turn')">ターン終了</button>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ coins: number }>()
defineEmits<{
  buy: [kind: 'coin' | 'action']
  'end-turn': []
}>()
</script>
