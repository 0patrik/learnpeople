const LEARNED_KEY = 'lp_learned'
const SUBSET_KEY = 'lp_subset'

function readLearned(): string[] {
  try {
    return JSON.parse(localStorage.getItem(LEARNED_KEY) ?? '[]')
  } catch {
    return []
  }
}

export function isLearned(id: string): boolean {
  return readLearned().includes(id)
}

export function getLearnedIds(): string[] {
  return readLearned()
}

export function markLearned(id: string): void {
  const learned = readLearned()
  if (!learned.includes(id)) {
    localStorage.setItem(LEARNED_KEY, JSON.stringify([...learned, id]))
  }
}

export function unmarkLearned(id: string): void {
  localStorage.setItem(LEARNED_KEY, JSON.stringify(readLearned().filter(x => x !== id)))
}

export function toggleLearned(id: string): boolean {
  if (isLearned(id)) {
    unmarkLearned(id)
    return false
  }
  markLearned(id)
  return true
}

export function getSubset(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SUBSET_KEY) ?? '[]')
  } catch {
    return []
  }
}

export function setSubset(ids: string[]): void {
  localStorage.setItem(SUBSET_KEY, JSON.stringify(ids))
}
