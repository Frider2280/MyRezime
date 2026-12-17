// The HTML works without JavaScript. Enhance native navigation and details when available.
const menu = document.querySelector('.menu')
const header = document.querySelector('header')
const nav = header.querySelector('nav')
const mobile = window.matchMedia('(max-width: 860px)')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.hidden = mobile.matches && !open
  menu.hidden = !mobile.matches
}
setMenu(false)
mobile.addEventListener('change', () => setMenu(false))
menu.addEventListener('click', () => setMenu(nav.hidden))
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false)
})
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !nav.hidden) {
    setMenu(false)
    menu.focus()
  }
})

const links = [...nav.querySelectorAll('a'), header.querySelector('.contact-link')]
const sections = links.map(link => document.querySelector(link.hash))
function highlight() {
  const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
  const active = end ? links.length - 1 : sections.findLastIndex(section =>
    section.getBoundingClientRect().top <= header.offsetHeight + 70)
  links.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', highlight, { passive: true })
window.addEventListener('resize', highlight)
highlight()

const dialog = document.querySelector('dialog')
if (dialog.showModal) {
  document.documentElement.classList.add('enhanced')
  document.querySelectorAll('article summary').forEach(button => {
    const article = button.closest('article')
    const title = article.querySelector('h3').textContent
    button.setAttribute('aria-label', 'Подробнее о проекте «' + title + '»')
    button.setAttribute('aria-haspopup', 'dialog')
    button.addEventListener('click', event => {
      event.preventDefault()
      dialog.querySelector('h3').textContent = title
      dialog.querySelector('#case-content').replaceChildren(
        article.querySelector('.tags').cloneNode(true),
        article.querySelector('.case').cloneNode(true),
      )
      dialog.showModal()
    })
  })
  dialog.querySelector('button').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close()
  })
}

const copy = document.querySelector('.copy')
if (navigator.clipboard?.writeText) {
  copy.hidden = false
  let timer
  copy.addEventListener('click', async () => {
    const status = document.querySelector('[role=status]')
    const address = document.querySelector('.email a')
    try {
      await navigator.clipboard.writeText(address.textContent)
      status.textContent = 'Почта скопирована'
      copy.classList.add('done')
    } catch {
      window.getSelection()?.selectAllChildren(address)
      status.textContent = 'Скопируйте выделенный адрес'
    }
    clearTimeout(timer)
    timer = setTimeout(() => {
      status.textContent = ''
      copy.classList.remove('done')
    }, 2600)
  })
}

import { mountKnot } from './knot.js'
mountKnot(document.querySelector('.visual'))
