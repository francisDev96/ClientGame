import { getState } from '../core/gameState.js'

export function canAfford(cost) {
  const s = getState()
  for (const resource in cost) {
    if ((s.resources[resource] || 0) < cost[resource]) {
      return false
    }
  }
  return true
}

export function payCost(cost) {
  const s = getState()
  for (const resource in cost) {
    s.resources[resource] -= cost[resource]
  }
}

export function addResource(resource, amount) {
  const s = getState()
  s.resources[resource] = (s.resources[resource] || 0) + amount
}

export function getResource(resource) {
  return getState().resources[resource] || 0
}
