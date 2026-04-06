<template>
  <section class="rounded-xl bg-white p-4 shadow">
    <h2 class="mb-3 text-lg font-bold">チャレンジフェーズ</h2>

    <div v-if="!selectedWord">
      <p class="mb-2 text-sm text-slate-600">単語を1つ選んでクイズに挑戦しましょう。</p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="word in words"
          :key="word.id"
          class="rounded bg-emerald-600 px-3 py-2 text-sm font-semibold text-white"
          @click="$emit('select-word', word.id)"
        >
          {{ word.word }}
        </button>
      </div>
    </div>

    <div v-else-if="!answered" class="space-y-3">
      <p class="font-semibold">{{ selectedWord.word }} の意味を選んでください。</p>
      <div class="grid gap-2 md:grid-cols-2">
        <button
          v-for="choice in visibleChoices"
          :key="choice"
          class="rounded border border-slate-300 px-3 py-2 text-left hover:bg-slate-100"
          @click="$emit('answer', choice)"
        >
          {{ choice }}
        </button>
      </div>
    </div>

    <div v-else class="space-y-2">
      <p class="font-semibold" :class="resultTextClass">{{ resultMessage }}</p>
      <p class="text-sm text-slate-600">正解: {{ selectedWord.correct }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { WordEntry } from '../types'

const props = defineProps<{
  words: WordEntry[]
  selectedWord: WordEntry | null
  answered: boolean
  resultMessage: string
  isCorrect: boolean | null
  hiddenChoice: string | null
}>()

defineEmits<{
  'select-word': [wordId: string]
  answer: [choice: string]
}>()

const visibleChoices = computed(() => {
  if (!props.selectedWord) return []
  if (!props.hiddenChoice) return props.selectedWord.choices
  return props.selectedWord.choices.filter((choice) => choice !== props.hiddenChoice)
})

const resultTextClass = computed(() => {
  if (props.isCorrect === null) return 'text-slate-700'
  return props.isCorrect ? 'text-emerald-600' : 'text-rose-600'
})
</script>
