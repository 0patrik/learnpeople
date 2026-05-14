// src/gallery.ts
import type { Person } from './types'
import { getLearnedIds } from './store'

export function renderGallery(
  container: HTMLElement,
  people: Person[],
  onRestudy: (person: Person) => void
): void {
  const learnedIds = getLearnedIds()
  const learned = people.filter(p => learnedIds.includes(p.id))

  container.innerHTML = `
    <div class="gallery-view">
      <div class="gallery-title">Learned — ${learned.length} / ${people.length}</div>
      ${learned.length === 0
        ? `<p class="gallery-empty">No one learned yet — start a deck</p>`
        : `<div class="gallery-grid">
            ${learned.map(p => `
              <div class="gallery-item" data-id="${p.id}">
                <img src="/people/${p.photo}" alt="${p.name}" />
                <div class="gallery-item-name">${p.name}</div>
              </div>
            `).join('')}
           </div>`
      }
    </div>
  `

  container.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = (item as HTMLElement).dataset.id!
      const person = people.find(p => p.id === id)
      if (person) onRestudy(person)
    })
  })
}
