import { getState } from '../core/gameState.js'
import { UNLOCK_COINS_FOR_BUILDINGS } from '../core/constants.js'

export function checkUnlocks() {
  const s = getState()

  if (s.resources.coins >= UNLOCK_COINS_FOR_BUILDINGS) {
    s.unlocked.buildingsPanel = true
    s.unlocked.warehouse = true
  }

  if (s.buildings.warehouse >= 1) {
    s.unlocked.resourcesPanel = true
    s.unlocked.gatherButton = true
    s.unlocked.cabin = true
    s.unlocked.farm = true
    s.unlocked.market = true
  }

  if (s.buildings.farm >= 1) {
    s.unlocked.stables = true
  }

  if (s.buildings.market >= 1) {
    s.unlocked.marketPanel = true
  }

  if (s.buildings.stables >= 1) {
    s.unlocked.horseBreeding = true
    s.unlocked.mill = true
  }

  if (s.buildings.mill >= 1) {
    s.unlocked.breadCrafting = true
    s.unlocked.tavern = true
    s.unlocked.panInMarket = true
  }
}
