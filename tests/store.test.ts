import { beforeEach, describe, expect, it } from 'vitest'
import {
  markLearned,
  unmarkLearned,
  isLearned,
  getLearnedIds,
  toggleLearned,
  setSubset,
  getSubset,
} from '../src/store'

describe('store', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('marks a person as learned', () => {
    markLearned('linus-torvalds')
    expect(isLearned('linus-torvalds')).toBe(true)
  })

  it('unmarks a learned person', () => {
    markLearned('linus-torvalds')
    unmarkLearned('linus-torvalds')
    expect(isLearned('linus-torvalds')).toBe(false)
  })

  it('getLearnedIds returns all learned ids', () => {
    markLearned('linus-torvalds')
    markLearned('elon-musk')
    expect(getLearnedIds()).toEqual(expect.arrayContaining(['linus-torvalds', 'elon-musk']))
  })

  it('does not duplicate learned ids', () => {
    markLearned('linus-torvalds')
    markLearned('linus-torvalds')
    expect(getLearnedIds().filter(id => id === 'linus-torvalds')).toHaveLength(1)
  })

  it('toggleLearned marks when not learned', () => {
    const result = toggleLearned('linus-torvalds')
    expect(result).toBe(true)
    expect(isLearned('linus-torvalds')).toBe(true)
  })

  it('toggleLearned unmarks when already learned', () => {
    markLearned('linus-torvalds')
    const result = toggleLearned('linus-torvalds')
    expect(result).toBe(false)
    expect(isLearned('linus-torvalds')).toBe(false)
  })

  it('setSubset and getSubset round-trip', () => {
    setSubset(['linus-torvalds', 'elon-musk'])
    expect(getSubset()).toEqual(['linus-torvalds', 'elon-musk'])
  })

  it('getSubset returns empty array by default', () => {
    expect(getSubset()).toEqual([])
  })
})
