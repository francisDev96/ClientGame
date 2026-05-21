import { getState } from '../core/gameState.js'
import { BUILDINGS } from '../data/buildings.js'
import { canAfford, payCost, addResource } from './resourceSystem.js'
import { CABIN_WORKERS, CABIN_BASE_COST, CABIN_INCREMENT, FARM_INTERVAL_MS } from '../core/constants.js'
import { checkUnlocks } from './victorySystem.js'
import { notify } from '../ui/notifications.js'
import { render } from '../ui/render.js'
import { saveState } from '../core/gameState.js'

export function getCabinCost() {
  const s = getState()
  const built = s.buildings.cabin || 0
  return {
    coins: CABIN_BASE_COST.coins + built * CABIN_INCREMENT.coins,
    stone: CABIN_BASE_COST.stone + built * CABIN_INCREMENT.stone
  }
}

export function canBuild(buildingId) {
  const s = getState()
  const def = BUILDINGS[buildingId]
  if (!def) return false
  if (s.gameStatus.won) return false
  if (!def.repeatable && s.buildings[buildingId] >= 1) return false

  let cost
  if (buildingId === 'cabin') {
    cost = getCabinCost()
  } else {
    cost = def.cost
  }
  return canAfford(cost)
}

export function buildBuilding(buildingId) {
  const s = getState()
  const def = BUILDINGS[buildingId]
  if (!def) return false
  if (s.gameStatus.won) return false
  if (!def.repeatable && s.buildings[buildingId] >= 1) return false

  let cost
  if (buildingId === 'cabin') {
    cost = getCabinCost()
  } else {
    cost = def.cost
  }

  if (!canAfford(cost)) return false

  payCost(cost)
  s.buildings[buildingId] = (s.buildings[buildingId] || 0) + 1

  switch (buildingId) {
    case 'warehouse':
      handleWarehouse()
      break
    case 'cabin':
      handleCabin()
      break
    case 'farm':
      handleFarm()
      break
    case 'market':
      handleMarket()
      break
    case 'stables':
      handleStables()
      break
    case 'mill':
      handleMill()
      break
    case 'tavern':
      handleTavern()
      break
  }

  checkUnlocks()
  render()
  saveState()
  return true
}

function handleWarehouse() {
  notify('Has construido el Almacén. Ahora puedes recoger recursos.')
}

function handleCabin() {
  addResource('workers', CABIN_WORKERS)
  notify(`Has construido una Cabaña. +${CABIN_WORKERS} trabajadores.`)
}

export function startFarmInterval() {
  const s = getState()
  if (s.timers.farmIntervalId) return
  s.timers.farmIntervalId = setInterval(() => {
    addResource('wheat', 1)
    notify('La granja ha producido 1 trigo.')
    render()
    saveState()
  }, FARM_INTERVAL_MS)
}

function handleFarm() {
  startFarmInterval()
  notify('Has construido la Granja. Ahora produces trigo automáticamente.')
}

function handleMarket() {
  notify('Has construido el Mercado. Ahora puedes comprar recursos.')
}

function handleStables() {
  notify('Has construido los Establos. Ahora puedes criar caballos.')
}

function handleMill() {
  notify('Has construido el Molino. Ahora puedes amasar pan.')
}

function handleTavern() {
  const s = getState()
  s.gameStatus.won = true
  s.timers.gameEndTime = Date.now()
  if (s.timers.farmIntervalId) {
    clearInterval(s.timers.farmIntervalId)
    s.timers.farmIntervalId = null
  }
  if (s.timers.timerIntervalId) {
    clearInterval(s.timers.timerIntervalId)
    s.timers.timerIntervalId = null
  }
  notify('¡Has construido la Taberna y has ganado la partida!')
}
