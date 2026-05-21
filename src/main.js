import { getState, hasSavedGame, resetState, saveState } from './core/gameState.js'
import { BUILDINGS } from './data/buildings.js'
import { MARKET_ITEMS } from './data/marketItems.js'
import { buildBuilding, getCabinCost } from './systems/buildingSystem.js'
import { buyItem } from './systems/marketSystem.js'
import { startCooldown } from './systems/cooldownSystem.js'
import { canAfford, addResource } from './systems/resourceSystem.js'
import { checkUnlocks } from './systems/victorySystem.js'
import { render } from './ui/render.js'
import { notify } from './ui/notifications.js'
import { saveGame, loadGame, resetGame } from './systems/saveSystem.js'
import {
  COOLDOWN_ALQUIMIA_FACTOR,
  COOLDOWN_GATHER_BASE,
  COOLDOWN_GATHER_MIN,
  GATHER_RANGE_OFFSET,
  HORSE_BREED_COST,
  BREAD_COST,
  BREAD_MIN_WORKERS
} from './core/constants.js'
import { randomInteger } from './core/utils.js'

function init() {
  if (hasSavedGame()) {
    loadGame()
  }

  render()
  bindEvents()
  startTimer()
}

function startTimer() {
  const s = getState()
  if (s.timers.timerIntervalId) return
  if (!s.gameStatus.won && s.timers.gameStartTime) {
    s.timers.timerIntervalId = setInterval(() => {
      render()
    }, 1000)
  }
}

function bindEvents() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button')
    if (!btn) return

    if (btn.id === 'btn-alchemy') {
      handleAlchemy()
    } else if (btn.id === 'btn-gather') {
      handleGather()
    } else if (btn.id === 'btn-breed-horse') {
      handleBreedHorse()
    } else if (btn.id === 'btn-make-bread') {
      handleMakeBread()
    } else if (btn.id === 'btn-save') {
      saveGame()
    } else if (btn.id === 'btn-load') {
      loadGame()
    } else if (btn.id === 'btn-reset') {
      if (confirm('¿Reiniciar partida? Se perderá todo el progreso.')) {
        resetGame()
        startTimer()
      }
    } else if (btn.dataset.building) {
      handleBuild(btn.dataset.building)
    } else if (btn.dataset.item) {
      handleBuy(btn.dataset.item)
    }
  })
}

function handleAlchemy() {
  const s = getState()
  if (s.gameStatus.won) return
  if (s.cooldowns.alchemy) return

  if (!s.gameStatus.started) {
    s.gameStatus.started = true
    s.timers.gameStartTime = Date.now()
    startTimer()
  }

  addResource('coins', 1)
  const cd = s.resources.coins * COOLDOWN_ALQUIMIA_FACTOR
  startCooldown('alchemy', cd, () => {
    checkUnlocks()
    render()
    saveState()
  })
  checkUnlocks()
  render()
  saveState()
}

function handleGather() {
  const s = getState()
  if (s.gameStatus.won) return
  if (s.cooldowns.gather) return

  const max = s.resources.workers + GATHER_RANGE_OFFSET
  const wood = randomInteger(0, max)
  const stone = randomInteger(0, max)

  addResource('wood', wood)
  addResource('stone', stone)

  const cd = Math.max(COOLDOWN_GATHER_MIN, COOLDOWN_GATHER_BASE - s.resources.workers)
  startCooldown('gather', cd, () => {
    render()
    saveState()
  })

  notify(`Has recogido ${wood} madera y ${stone} piedra.`)
  render()
  saveState()
}

function handleBreedHorse() {
  const s = getState()
  if (s.gameStatus.won) return
  if (!s.unlocked.horseBreeding) return
  if (!canAfford(HORSE_BREED_COST)) {
    notify('No tienes suficientes recursos para criar un caballo.')
    return
  }

  const cost = HORSE_BREED_COST
  for (const res in cost) {
    s.resources[res] -= cost[res]
  }
  s.resources.horses = (s.resources.horses || 0) + 1
  notify('Has criado un caballo.')
  checkUnlocks()
  render()
  saveState()
}

function handleMakeBread() {
  const s = getState()
  if (s.gameStatus.won) return
  if (!s.unlocked.breadCrafting) return
  if (s.resources.workers < BREAD_MIN_WORKERS) {
    notify(`Necesitas al menos ${BREAD_MIN_WORKERS} trabajadores para amasar pan.`)
    return
  }
  if (!canAfford(BREAD_COST)) {
    notify('No tienes suficiente trigo para amasar pan.')
    return
  }

  const cost = BREAD_COST
  for (const res in cost) {
    s.resources[res] -= cost[res]
  }
  s.resources.bread = (s.resources.bread || 0) + 1
  notify('Has amasado 1 pan.')
  checkUnlocks()
  render()
  saveState()
}

function handleBuild(buildingId) {
  buildBuilding(buildingId)
}

function handleBuy(itemId) {
  buyItem(itemId)
}

init()
