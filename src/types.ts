export type CardType = 'coin' | 'action' | 'word'
export type ActionType = 'hint' | 'double' | 'retry'

export interface Card {
  id: string
  type: CardType
  name: string
  actionType?: ActionType
}

export interface WordEntry {
  id: string
  word: string
  correct: string
  choices: string[]
}
