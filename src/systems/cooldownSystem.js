import { getState } from '../core/gameState.js'

export function isOnCooldown(key) {
  return getState().cooldowns[key] || false
}

export function startCooldown(key, seconds, onEnd) {
  const s = getState()
  if (s.cooldowns[key]) return
  s.cooldowns[key] = true
  setTimeout(() => {
    s.cooldowns[key] = false
    if (onEnd) onEnd()
  }, seconds * 1000)
}
