export function randomInteger(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export function formatTime(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(h)}:${pad(m)}:${pad(s)}`
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}
