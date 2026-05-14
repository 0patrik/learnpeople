// src/card.ts
import type { Person } from './types'
import { toggleLearned, isLearned } from './store'

const FACES = [
  {
    neon: '#00ffe1',
    render: (p: Person) => `
      <div class="face-label" style="color:#00ffe1">WHO IS THIS?</div>
      <img src="/people/${p.photo}" alt="${p.name}"
        style="width:160px;height:160px;border-radius:8px;object-fit:cover;
               border:1.5px solid #00ffe1;box-shadow:0 0 10px rgba(0,255,225,0.2)" />
    `,
  },
  {
    neon: '#bf00ff',
    render: (p: Person) => `
      <div class="face-label" style="color:#bf00ff">NAME</div>
      <div style="font-size:22px;font-weight:600;color:#fff;letter-spacing:1px;text-align:center">
        ${p.name}
      </div>
    `,
  },
  {
    neon: '#ff004c',
    render: (p: Person) => `
      <div class="face-label" style="color:#ff004c">KNOWN FOR</div>
      <p style="font-size:14px;color:#ccc;line-height:1.7;text-align:center">${p.knownFor}</p>
    `,
  },
  {
    neon: '#00ff88',
    render: (p: Person) => `
      <div class="face-label" style="color:#00ff88">UNIQUE EDGE</div>
      <p style="font-size:14px;color:#ccc;line-height:1.7;text-align:center">${p.uniqueEdge}</p>
    `,
  },
  {
    neon: '#ffaa00',
    render: (p: Person) => {
      const age = new Date().getFullYear() - p.birthYear
      return `
        <div class="face-label" style="color:#ffaa00">ORIGIN</div>
        <div style="display:flex;flex-direction:column;gap:10px;align-items:center">
          <div style="font-size:36px">${p.nationalityFlag}</div>
          <div style="font-family:var(--font-mono);font-size:12px;color:#ccc;letter-spacing:1px">
            ${p.nationality}
          </div>
          <div style="width:36px;height:1px;background:rgba(255,170,0,0.3)"></div>
          <div style="font-size:32px">${p.residencyFlag}</div>
          <div style="font-family:var(--font-mono);font-size:12px;color:#ccc;letter-spacing:1px;text-align:center">
            ${p.currentResidency}
          </div>
          <div style="font-family:var(--font-mono);font-size:10px;color:#ffaa00;letter-spacing:3px;margin-top:4px">
            AGE ${age}
          </div>
        </div>
      `
    },
  },
] as const

export function createCard(
  person: Person,
  onLearnedChange: (id: string, learned: boolean) => void
): HTMLElement {
  let currentFace = 0
  let isAnimating = false

  const stack = document.createElement('div')
  stack.className = 'card-stack'
  stack.innerHTML = `
    <div class="card-ghost"></div>
    <div class="card-ghost"></div>
    <div class="card-ghost"></div>
    <div class="card-ghost"></div>
    <div class="card-main">
      <div class="card-faces"></div>
      <div class="card-dots">
        ${FACES.map(() => '<div class="card-dot"></div>').join('')}
      </div>
      <label class="learned-checkbox">
        <input type="checkbox" ${isLearned(person.id) ? 'checked' : ''} />
        <span>Learned</span>
      </label>
    </div>
  `

  const card = stack.querySelector('.card-main') as HTMLElement
  const facesContainer = stack.querySelector('.card-faces') as HTMLElement
  const dots = Array.from(stack.querySelectorAll('.card-dot')) as HTMLElement[]
  const checkbox = stack.querySelector('input[type="checkbox"]') as HTMLInputElement

  FACES.forEach((face, i) => {
    const el = document.createElement('div')
    el.className = 'card-face'
    if (i === 0) el.classList.add('active')
    el.innerHTML = face.render(person)
    facesContainer.appendChild(el)
  })

  function setNeon(index: number) {
    const neon = FACES[index].neon
    card.style.borderColor = neon
    card.style.boxShadow = `0 0 14px ${neon}40`
    dots.forEach((dot, i) => {
      if (i === index) {
        dot.style.background = neon
        dot.style.boxShadow = `0 0 5px ${neon}`
      } else {
        dot.style.background = ''
        dot.style.boxShadow = ''
      }
    })
  }

  card.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.learned-checkbox')) return
    if (isAnimating) return
    isAnimating = true

    const faceEls = Array.from(facesContainer.querySelectorAll('.card-face')) as HTMLElement[]
    const outgoing = faceEls[currentFace]
    const nextIndex = (currentFace + 1) % FACES.length
    const incoming = faceEls[nextIndex]

    outgoing.classList.add('exiting')
    outgoing.classList.remove('active')

    // force incoming to start off-screen before activating
    incoming.style.transition = 'none'
    incoming.style.transform = 'translateX(100%)'
    incoming.style.opacity = '0'
    incoming.offsetHeight // reflow

    incoming.style.transition = ''
    incoming.style.transform = ''
    incoming.style.opacity = ''
    incoming.classList.add('active')

    setTimeout(() => {
      outgoing.classList.remove('exiting')
      outgoing.style.transform = ''
      outgoing.style.opacity = ''
      currentFace = nextIndex
      setNeon(currentFace)
      isAnimating = false
    }, 300)
  })

  checkbox.addEventListener('change', (e) => {
    e.stopPropagation()
    // Sync checkbox to actual toggle result in case of race
    checkbox.checked = toggleLearned(person.id)
    onLearnedChange(person.id, checkbox.checked)
  })

  setNeon(0)
  return stack
}
