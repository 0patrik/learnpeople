import type { Person } from './types'

export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function getRandomUnlearned(people: Person[], learnedIds: string[]): Person[] {
  return shuffle(people.filter(p => !learnedIds.includes(p.id)))
}

export function getCustomSubset(people: Person[], subsetIds: string[]): Person[] {
  return subsetIds
    .map(id => people.find(p => p.id === id))
    .filter((p): p is Person => p !== undefined)
}
