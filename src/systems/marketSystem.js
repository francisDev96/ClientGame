import { MARKET_ITEMS } from '../data/marketItems.js'
import { getState, saveState } from '../core/gameState.js'
import { canAfford, payCost } from './resourceSystem.js'
import { notify } from '../ui/notifications.js'
import { render } from '../ui/render.js'

export function buyItem(itemId) {
  const s = getState()
  if (s.gameStatus.won) return false

  const def = MARKET_ITEMS[itemId]
  if (!def) return false

  if (def.unlockedBy === 'mill' && s.buildings.mill < 1) return false
  if (def.unlockedBy === 'market' && s.buildings.market < 1) return false

  if (!canAfford(def.cost)) {
    notify('No tienes recursos suficientes.')
    return false
  }

  payCost(def.cost)
  for (const resource in def.gives) {
    s.resources[resource] = (s.resources[resource] || 0) + def.gives[resource]
  }

  notify(`Has comprado 1 ${def.name.toLowerCase()} por ${Object.values(def.cost)[0]} monedas.`)
  render()
  saveState()
  return true
}
