import { MAX_MESSAGES } from '../core/constants.js'

const messages = []

export function notify(text) {
  messages.unshift(text)
  if (messages.length > MAX_MESSAGES) {
    messages.pop()
  }
  const el = document.getElementById('messages-list')
  if (el) {
    el.innerHTML = messages.map(m => `<div class="message">${m}</div>`).join('')
  }
}
