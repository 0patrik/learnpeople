import { describe, expect, it } from 'vitest'
import { getRandomUnlearned, getCustomSubset, shuffle } from '../src/deck'
import type { Person } from '../src/types'

function makePerson(id: string, tags: string[] = ['global']): Person {
  return {
    id, name: id, photo: `${id}.jpg`,
    knownFor: '', uniqueEdge: '',
    nationality: '', nationalityFlag: '',
    currentResidency: '', residencyFlag: '',
    birthYear: 1980, tags,
  }
}

describe('deck', () => {
  it('getRandomUnlearned excludes learned people', () => {
    const people = [makePerson('a'), makePerson('b'), makePerson('c')]
    const deck = getRandomUnlearned(people, ['a'])
    expect(deck.map(p => p.id)).not.toContain('a')
    expect(deck).toHaveLength(2)
  })

  it('getRandomUnlearned returns all when none learned', () => {
    const people = [makePerson('a'), makePerson('b')]
    expect(getRandomUnlearned(people, [])).toHaveLength(2)
  })

  it('getRandomUnlearned returns empty when all learned', () => {
    const people = [makePerson('a'), makePerson('b')]
    expect(getRandomUnlearned(people, ['a', 'b'])).toHaveLength(0)
  })

  it('getCustomSubset returns only requested ids in order', () => {
    const people = [makePerson('a'), makePerson('b'), makePerson('c')]
    const deck = getCustomSubset(people, ['c', 'a'])
    expect(deck.map(p => p.id)).toEqual(['c', 'a'])
  })

  it('getCustomSubset ignores ids not in people list', () => {
    const people = [makePerson('a')]
    expect(getCustomSubset(people, ['a', 'nonexistent'])).toHaveLength(1)
  })

  it('shuffle returns same elements', () => {
    const arr = [1, 2, 3, 4, 5]
    const result = shuffle([...arr])
    expect(result).toHaveLength(5)
    expect(result).toEqual(expect.arrayContaining(arr))
  })
})
