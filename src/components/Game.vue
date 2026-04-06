<template>
  <div class="mx-auto max-w-5xl space-y-4">
    <header class="rounded-xl bg-white p-4 shadow">
      <h1 class="text-2xl font-bold">英語学習カードゲーム（MVP）</h1>
      <div class="mt-2 flex flex-wrap gap-4 text-sm">
        <div>ターン: {{ turn }} / {{ MAX_TURN }}</div>
        <div>スコア（単語カード）: {{ score }}</div>
        <div>手札金貨: {{ coinsInHand }}</div>
      </div>
    </header>

    <div v-if="isGameEnd" class="rounded-xl bg-white p-6 text-center shadow">
      <h2 class="text-xl font-bold">ゲーム終了！</h2>
      <p class="mt-2">最終スコア: {{ score }} 点</p>
      <button class="mt-4 rounded bg-emerald-600 px-4 py-2 font-semibold text-white" @click="resetGame">もう一度遊ぶ</button>
    </div>

    <template v-else>
      <Hand :hand="hand" />

      <section class="rounded-xl bg-white p-4 shadow">
        <h2 class="mb-2 text-lg font-bold">アクション（1ターン最大1回）</h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="card in actionCardsInHand"
            :key="card.id"
            class="rounded bg-indigo-600 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            :disabled="usedActionThisTurn || challengeAnswered"
            @click="useAction(card.id)"
          >
            {{ card.name }} を使用
          </button>
        </div>
        <p class="mt-2 text-sm text-slate-600">{{ actionMessage }}</p>
      </section>

      <Challenge
        :words="challengeWords"
        :selected-word="selectedWord"
        :answered="challengeAnswered"
        :result-message="resultMessage"
        :is-correct="isCorrect"
        :hidden-choice="hiddenChoice"
        @select-word="selectWord"
        @answer="answerQuestion"
      />

      <Shop :coins="coinsInHand" @buy="buyCard" @end-turn="endTurn" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { WORDS } from '../data'
import type { ActionType, Card, WordEntry } from '../types'
import Challenge from './Challenge.vue'
import Hand from './Hand.vue'
import Shop from './Shop.vue'

const MAX_TURN = 10

const actionLabels: Record<ActionType, string> = {
  hint: 'Hint',
  double: 'Double',
  retry: 'Retry',
}

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function createCoinCard(): Card {
  return { id: uid(), type: 'coin', name: '金貨' }
}

function createActionCard(actionType?: ActionType): Card {
  const available: ActionType[] = ['hint', 'double', 'retry']
  const chosen = actionType ?? available[Math.floor(Math.random() * available.length)]
  return { id: uid(), type: 'action', name: `Action: ${actionLabels[chosen]}`, actionType: chosen }
}

const state = reactive({
  drawPile: [] as Card[],
  discardPile: [] as Card[],
})

const hand = ref<Card[]>([])
const turn = ref(1)
const score = ref(0)

const challengeWords = ref<WordEntry[]>([])
const selectedWord = ref<WordEntry | null>(null)
const challengeAnswered = ref(false)
const resultMessage = ref('')
const isCorrect = ref<boolean | null>(null)

const usedActionThisTurn = ref(false)
const actionMessage = ref('未使用')
const actionEffect = ref<ActionType | null>(null)
const hiddenChoice = ref<string | null>(null)
const retryAvailable = ref(false)

const isGameEnd = computed(() => turn.value > MAX_TURN)
const coinsInHand = computed(() => hand.value.filter((card) => card.type === 'coin').length)
const actionCardsInHand = computed(() => hand.value.filter((card) => card.type === 'action'))

function shuffle<T>(arr: T[]): T[] {
  const cloned = [...arr]
  for (let i = cloned.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cloned[i], cloned[j]] = [cloned[j], cloned[i]]
  }
  return cloned
}

function setupDeck() {
  state.drawPile = shuffle([
    ...Array.from({ length: 7 }, () => createCoinCard()),
    createActionCard('hint'),
    createActionCard('double'),
    createActionCard('retry'),
  ])
  state.discardPile = []
  hand.value = []
}

function drawCards(count: number) {
  for (let i = 0; i < count; i++) {
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) break
      state.drawPile = shuffle(state.discardPile)
      state.discardPile = []
    }
    const card = state.drawPile.shift()
    if (card) hand.value.push(card)
  }
}

function setupTurn() {
  hand.value = []
  drawCards(5)
  challengeWords.value = shuffle(WORDS).slice(0, 5)
  selectedWord.value = null
  challengeAnswered.value = false
  resultMessage.value = ''
  isCorrect.value = null
  usedActionThisTurn.value = false
  actionMessage.value = '未使用'
  actionEffect.value = null
  hiddenChoice.value = null
  retryAvailable.value = false
}

function removeActionCardFromHand(cardId: string) {
  const idx = hand.value.findIndex((card) => card.id === cardId)
  if (idx >= 0) {
    hand.value.splice(idx, 1)
  }
}

function useAction(cardId: string) {
  if (usedActionThisTurn.value || challengeAnswered.value) return

  const card = hand.value.find((item) => item.id === cardId)
  if (!card || card.type !== 'action' || !card.actionType) return

  removeActionCardFromHand(cardId)
  usedActionThisTurn.value = true
  actionEffect.value = card.actionType
  actionMessage.value = `${actionLabels[card.actionType]} を使用中`

  if (card.actionType === 'hint' && selectedWord.value) {
    const wrongChoices = selectedWord.value.choices.filter((c) => c !== selectedWord.value?.correct)
    hiddenChoice.value = wrongChoices[Math.floor(Math.random() * wrongChoices.length)]
  }

  if (card.actionType === 'retry') {
    retryAvailable.value = true
  }
}

function selectWord(wordId: string) {
  if (selectedWord.value) return
  selectedWord.value = challengeWords.value.find((word) => word.id === wordId) ?? null

  if (actionEffect.value === 'hint' && selectedWord.value) {
    const wrongChoices = selectedWord.value.choices.filter((c) => c !== selectedWord.value?.correct)
    hiddenChoice.value = wrongChoices[Math.floor(Math.random() * wrongChoices.length)]
  }
}

function awardWordPoint() {
  const amount = actionEffect.value === 'double' ? 2 : 1
  score.value += amount
  for (let i = 0; i < amount; i++) {
    state.discardPile.push({ id: uid(), type: 'word', name: '単語カード' })
  }
}

function answerQuestion(choice: string) {
  if (!selectedWord.value || challengeAnswered.value) return

  const correct = choice === selectedWord.value.correct

  if (correct) {
    isCorrect.value = true
    resultMessage.value = actionEffect.value === 'double' ? '正解！単語カードを2枚獲得！' : '正解！単語カードを1枚獲得！'
    awardWordPoint()
    challengeAnswered.value = true
    return
  }

  if (retryAvailable.value) {
    retryAvailable.value = false
    resultMessage.value = '不正解。Retry効果でもう一度回答できます。'
    isCorrect.value = false
    return
  }

  isCorrect.value = false
  resultMessage.value = '不正解。今回は獲得なし。'
  challengeAnswered.value = true
}

function buyCard(kind: 'coin' | 'action') {
  const currentCoins = coinsInHand.value
  if (kind === 'coin' && currentCoins >= 2) {
    removeCoinsFromHand(2)
    state.discardPile.push(createCoinCard())
  }
  if (kind === 'action' && currentCoins >= 3) {
    removeCoinsFromHand(3)
    state.discardPile.push(createActionCard())
  }
}

function removeCoinsFromHand(amount: number) {
  let left = amount
  hand.value = hand.value.filter((card) => {
    if (left > 0 && card.type === 'coin') {
      left--
      return false
    }
    return true
  })
}

function cleanupHandToDiscard() {
  state.discardPile.push(...hand.value)
  hand.value = []
}

function endTurn() {
  if (!challengeAnswered.value) {
    resultMessage.value = '先にチャレンジを完了してください。'
    return
  }
  cleanupHandToDiscard()
  turn.value += 1
  if (!isGameEnd.value) {
    setupTurn()
  }
}

function resetGame() {
  turn.value = 1
  score.value = 0
  setupDeck()
  setupTurn()
}

resetGame()
</script>
