import { getState } from '../core/gameState.js'
import { BUILDINGS } from '../data/buildings.js'
import { MARKET_ITEMS } from '../data/marketItems.js'
import { canBuild, getCabinCost } from '../systems/buildingSystem.js'
import { isOnCooldown } from '../systems/cooldownSystem.js'
import { canAfford } from '../systems/resourceSystem.js'
import { COOLDOWN_ALQUIMIA_FACTOR, COOLDOWN_GATHER_BASE, COOLDOWN_GATHER_MIN, HORSE_BREED_COST, BREAD_COST, BREAD_MIN_WORKERS } from '../core/constants.js'
import { formatTime } from '../core/utils.js'
import { showVictoryScreen } from './screens.js'

export function render() {
  const s = getState()

  if (s.gameStatus.won) {
    showVictoryScreen()
  }

  renderResources(s)
  renderAlchemyButton(s)
  renderGatherButton(s)
  renderBuildingsPanel(s)
  renderMarketPanel(s)
  renderSpecialActions(s)
  renderGameTimer(s)
}

function renderResources(s) {
  const panel = document.getElementById('resources-panel')
  if (!panel) return

  const show = s.unlocked.resourcesPanel
  panel.style.display = show ? 'flex' : 'none'
  if (!show) return

  const resourceLabels = {
    coins: 'Monedas',
    stone: 'Piedra',
    wood: 'Madera',
    workers: 'Trabajadores',
    wheat: 'Trigo',
    leather: 'Cuero',
    horses: 'Caballos',
    bread: 'Pan'
  }

  panel.innerHTML = Object.entries(resourceLabels)
    .map(([key, label]) => `<div class="resource"><span class="resource-label">${label}</span><span class="resource-value">${s.resources[key] || 0}</span></div>`)
    .join('')
}

function renderAlchemyButton(s) {
  const btn = document.getElementById('btn-alchemy')
  if (!btn) return

  const onCooldown = s.cooldowns.alchemy
  btn.disabled = onCooldown || s.gameStatus.won
  if (onCooldown) {
    const cd = s.resources.coins * COOLDOWN_ALQUIMIA_FACTOR
    btn.textContent = `Esperando ${cd.toFixed(2)}s...`
  } else {
    btn.textContent = 'Alquimia disponible'
  }
}

function renderGatherButton(s) {
  const btn = document.getElementById('btn-gather')
  if (!btn) return

  const show = s.unlocked.gatherButton
  btn.style.display = show ? 'block' : 'none'
  if (!show) return

  const onCooldown = s.cooldowns.gather
  btn.disabled = onCooldown || s.gameStatus.won
  if (onCooldown) {
    const cd = Math.max(COOLDOWN_GATHER_MIN, COOLDOWN_GATHER_BASE - s.resources.workers)
    btn.textContent = `Recogiendo... ${cd}s`
  } else {
    btn.textContent = 'Recoger'
  }
}

function renderBuildingsPanel(s) {
  const panel = document.getElementById('buildings-panel')
  if (!panel) return

  const show = s.unlocked.buildingsPanel
  panel.style.display = show ? 'block' : 'none'
  if (!show) return

  const buildingOrder = ['warehouse', 'cabin', 'farm', 'market', 'stables', 'mill', 'tavern']

  panel.innerHTML = '<h3>Edificios</h3>' +
    buildingOrder.map(id => {
      const def = BUILDINGS[id]
      if (!def) return ''
      const isUnlocked = s.unlocked[id] || false
      const built = s.buildings[id] || 0
      const alreadyBuilt = !def.repeatable && built >= 1

      let costText = ''
      let costObj
      if (id === 'cabin') {
        costObj = getCabinCost()
      } else {
        costObj = def.cost
      }
      costText = Object.entries(costObj).map(([res, amt]) => `${amt} ${res}`).join(', ')

      if (id === 'warehouse' && !isUnlocked && s.resources.coins >= 2) {
        // Warehouse should be unlockable once we have 2 coins and buildings panel is visible
        // but the unlock check happens in checkUnlocks
      }

      const canBuildNow = isUnlocked && canBuild(id) && !alreadyBuilt
      const cantAfford = isUnlocked && !alreadyBuilt && !canAfford(costObj)

      let statusClass = 'building-locked'
      let statusText = '🔒 Bloqueado'
      let btnHtml = ''

      if (alreadyBuilt) {
        statusClass = 'building-built'
        statusText = '✅ Construido'
      } else if (isUnlocked) {
        if (canBuildNow) {
          statusClass = 'building-available'
          statusText = 'Disponible'
          btnHtml = `<button class="btn-build" data-building="${id}">Construir (${costText})</button>`
        } else {
          statusClass = 'building-unaffordable'
          statusText = `Faltan recursos: ${costText}`
          btnHtml = `<button class="btn-build" disabled>Construir (${costText})</button>`
        }
      }

      const repeatText = def.repeatable ? ` (${built} construidas)` : ''

      return `<div class="building ${statusClass}">
        <div class="building-name">${def.name}${repeatText}</div>
        <div class="building-desc">${def.description}</div>
        <div class="building-status">${statusText}</div>
        ${btnHtml}
      </div>`
    }).join('')
}

function renderMarketPanel(s) {
  const panel = document.getElementById('market-panel')
  if (!panel) return

  const show = s.unlocked.marketPanel
  panel.style.display = show ? 'block' : 'none'
  if (!show) return

  panel.innerHTML = '<h3>Mercado</h3>'

  for (const itemId in MARKET_ITEMS) {
    const def = MARKET_ITEMS[itemId]

    if (def.unlockedBy === 'mill' && s.buildings.mill < 1) continue
    if (s.buildings.market < 1) continue

    const affordable = canAfford(def.cost)
    const costText = Object.entries(def.cost).map(([res, amt]) => `${amt} ${res}`).join(', ')
    const canBuy = affordable && !s.gameStatus.won

    panel.innerHTML += `<div class="market-item">
      <span>${def.name} — ${costText}</span>
      <button class="btn-buy" data-item="${itemId}" ${canBuy ? '' : 'disabled'}>Comprar</button>
    </div>`
  }
}

function renderSpecialActions(s) {
  const panel = document.getElementById('special-actions-panel')
  if (!panel) return

  const showHorse = s.unlocked.horseBreeding
  const showBread = s.unlocked.breadCrafting

  panel.style.display = (showHorse || showBread) ? 'block' : 'none'
  if (!showHorse && !showBread) return

  let html = '<h3>Acciones especiales</h3>'

  if (showHorse) {
    const canBreed = !s.gameStatus.won && canAfford(HORSE_BREED_COST)
    const costText = Object.entries(HORSE_BREED_COST).map(([res, amt]) => `${amt} ${res}`).join(', ')
    html += `<div class="special-action">
      <span>Criar caballo (${costText})</span>
      <button id="btn-breed-horse" ${canBreed ? '' : 'disabled'}>Criar</button>
    </div>`
  }

  if (showBread) {
    const hasWorkers = s.resources.workers >= BREAD_MIN_WORKERS
    const hasWheat = canAfford(BREAD_COST)
    const canMake = !s.gameStatus.won && hasWorkers && hasWheat
    const costText = Object.entries(BREAD_COST).map(([res, amt]) => `${amt} ${res}`).join(', ')
    html += `<div class="special-action">
      <span>Amasar pan (${costText}, mínimo ${BREAD_MIN_WORKERS} trabajadores)</span>
      <button id="btn-make-bread" ${canMake ? '' : 'disabled'}>Amasar</button>
    </div>`
  }

  panel.innerHTML = html
}

function renderGameTimer(s) {
  const el = document.getElementById('game-timer')
  if (!el) return

  if (s.timers.gameStartTime && !s.gameStatus.won) {
    const elapsed = Math.floor((Date.now() - s.timers.gameStartTime) / 1000)
    el.textContent = `Tiempo: ${formatTime(elapsed)}`
  } else if (s.gameStatus.won && s.timers.gameStartTime && s.timers.gameEndTime) {
    const elapsed = Math.floor((s.timers.gameEndTime - s.timers.gameStartTime) / 1000)
    el.textContent = `Tiempo final: ${formatTime(elapsed)}`
  } else {
    el.textContent = ''
  }
}
