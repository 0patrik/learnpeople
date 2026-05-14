// src/main.ts
import './style.css'
import type { Person } from './types'
import { renderHome } from './home'
import { renderGallery } from './gallery'
import { createCard } from './card'
import { getLearnedIds } from './store'

async function init() {
  const res = await fetch('/data.json')
  const people: Person[] = await res.json()

  const app = document.getElementById('app')!

  function renderNav(activeView: 'home' | 'gallery') {
    const existing = document.querySelector('.nav')
    if (existing) existing.remove()
    const nav = document.createElement('nav')
    nav.className = 'nav'
    nav.innerHTML = `
      <div class="nav-logo">LearnPeople</div>
      <div class="nav-links">
        <button class="nav-link ${activeView === 'home' ? 'active' : ''}" data-route="home">Deck</button>
        <button class="nav-link ${activeView === 'gallery' ? 'active' : ''}" data-route="gallery">Gallery</button>
      </div>
    `
    nav.querySelectorAll('.nav-link').forEach(btn => {
      btn.addEventListener('click', () => {
        const route = (btn as HTMLElement).dataset.route!
        window.location.hash = route === 'gallery' ? '#/gallery' : '#/'
      })
    })
    document.body.prepend(nav)
  }

  function showHome() {
    cleanupDeck()
    renderNav('home')
    app.innerHTML = ''
    renderHome(app, people, (deck) => startDeck(deck))
  }

  function showGallery() {
    cleanupDeck()
    renderNav('gallery')
    app.innerHTML = ''
    renderGallery(app, people, (person) => startDeck([person]))
  }

  let deckProgressEl: HTMLElement | null = null
  let deckBackBtn: HTMLElement | null = null

  function cleanupDeck() {
    deckProgressEl?.remove(); deckProgressEl = null
    deckBackBtn?.remove();    deckBackBtn = null
  }

  function startDeck(deck: Person[]) {
    document.querySelector('.nav')?.remove()
    app.innerHTML = ''

    let index = 0

    const progressEl = document.createElement('div')
    progressEl.className = 'deck-progress'
    document.body.appendChild(progressEl)
    deckProgressEl = progressEl

    const backBtn = document.createElement('button')
    backBtn.className = 'btn'
    backBtn.style.cssText = 'position:fixed;top:16px;left:24px;padding:6px 16px;font-size:10px;letter-spacing:2px'
    backBtn.textContent = '← BACK'
    backBtn.addEventListener('click', () => {
      cleanupDeck()
      window.location.hash = '#/'
    })
    document.body.appendChild(backBtn)
    deckBackBtn = backBtn

    function showCard() {
      app.innerHTML = ''

      if (index >= deck.length) {
        cleanupDeck()
        app.innerHTML = `
          <div class="done-screen">
            <h2>Deck Complete</h2>
            <p>${getLearnedIds().filter(id => deck.some(p => p.id === id)).length} of ${deck.length} marked learned</p>
            <button class="btn" id="btn-gallery" style="margin-top:16px">View Gallery</button>
            <button class="btn btn--purple" id="btn-home" style="margin-top:8px">Back to Home</button>
          </div>
        `
        app.querySelector('#btn-gallery')?.addEventListener('click', () => {
          window.location.hash = '#/gallery'
        })
        app.querySelector('#btn-home')?.addEventListener('click', () => {
          window.location.hash = '#/'
        })
        return
      }

      progressEl.textContent = `${index + 1} / ${deck.length}`

      const person = deck[index]
      const card = createCard(person, (_id, _learned) => {
        // Optionally auto-advance on learn — not implemented, user clicks to advance
      })
      app.appendChild(card)

      const nextBtn = document.createElement('button')
      nextBtn.className = 'btn'
      nextBtn.style.cssText = 'margin-top:32px;font-size:10px;letter-spacing:2px'
      nextBtn.textContent = index < deck.length - 1 ? 'NEXT →' : 'FINISH'
      nextBtn.addEventListener('click', () => {
        index++
        showCard()
      })
      app.appendChild(nextBtn)
    }

    showCard()
  }

  function route() {
    const hash = window.location.hash
    if (hash === '#/gallery') {
      showGallery()
    } else {
      showHome()
    }
  }

  window.addEventListener('hashchange', route)
  route()
}

init()
