// src/home.ts
import type { Person } from './types'
import { getSubset, setSubset } from './store'
import { getRandomUnlearned, getCustomSubset } from './deck'
import { getLearnedIds } from './store'

export function renderHome(
  container: HTMLElement,
  people: Person[],
  onStart: (deck: Person[]) => void
): void {
  let activeTag = 'all'
  let subsetOpen = false

  function getFilteredPeople(): Person[] {
    if (activeTag === 'all') return people
    return people.filter(p => p.tags.includes(activeTag))
  }

  function buildSubsetList(): string {
    const filtered = getFilteredPeople()
    const selected = getSubset()
    return filtered.map(p => `
      <label class="subset-item">
        <input type="checkbox" data-id="${p.id}" ${selected.includes(p.id) ? 'checked' : ''} />
        <span class="subset-item-name">${p.name}</span>
        <span class="subset-item-tags">${p.tags.join(' · ')}</span>
      </label>
    `).join('')
  }

  function render() {
    container.innerHTML = `
      <div class="home-view">
        <div class="home-title">Learn People</div>
        <div class="home-actions">
          <button class="btn" id="btn-random">Random Unlearned</button>
          <button class="btn btn--purple" id="btn-subset">Custom Subset</button>
        </div>
        ${subsetOpen ? `
          <div style="width:100%">
            <div class="tag-filter">
              <button class="tag-btn ${activeTag === 'all' ? 'active' : ''}" data-tag="all">All</button>
              <button class="tag-btn ${activeTag === 'finnish' ? 'active' : ''}" data-tag="finnish">Finnish</button>
              <button class="tag-btn ${activeTag === 'global' ? 'active' : ''}" data-tag="global">Global</button>
            </div>
            <div class="subset-list">${buildSubsetList()}</div>
            <div style="display:flex;gap:12px;margin-top:16px">
              <button class="btn btn--purple" id="btn-start-subset">Start Subset</button>
              <button class="btn" id="btn-select-all">Select All</button>
            </div>
          </div>
        ` : ''}
      </div>
    `
    attachListeners()
  }

  function attachListeners() {
    container.querySelector('#btn-random')?.addEventListener('click', () => {
      const deck = getRandomUnlearned(people, getLearnedIds())
      if (deck.length === 0) {
        alert('No unlearned people left! Check the gallery.')
        return
      }
      onStart(deck)
    })

    container.querySelector('#btn-subset')?.addEventListener('click', () => {
      subsetOpen = !subsetOpen
      render()
    })

    container.querySelectorAll('.tag-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTag = (btn as HTMLElement).dataset.tag ?? 'all'
        // preserve checked state before re-render
        saveChecked()
        render()
      })
    })

    container.querySelectorAll('.subset-item input').forEach(input => {
      input.addEventListener('change', saveChecked)
    })

    container.querySelector('#btn-select-all')?.addEventListener('click', () => {
      const filtered = getFilteredPeople()
      const existing = getSubset()
      const visibleIds = filtered.map(p => p.id)
      const preserved = existing.filter(id => !visibleIds.includes(id))
      setSubset([...preserved, ...visibleIds])
      render()
    })

    container.querySelector('#btn-start-subset')?.addEventListener('click', () => {
      const ids = getSubset()
      if (ids.length === 0) {
        alert('Select at least one person.')
        return
      }
      onStart(getCustomSubset(people, ids))
    })
  }

  function saveChecked() {
    const checked = Array.from(
      container.querySelectorAll('.subset-item input:checked')
    ).map(el => (el as HTMLInputElement).dataset.id!)
    // merge with existing subset (preserve selections across tag switches)
    const existing = getSubset()
    const visibleIds = getFilteredPeople().map(p => p.id)
    const preserved = existing.filter(id => !visibleIds.includes(id))
    setSubset([...preserved, ...checked])
  }

  render()
}
