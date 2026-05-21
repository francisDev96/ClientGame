import { loadState, saveState, hasSavedGame, getState, resetState } from '../core/gameState.js'
import { notify } from '../ui/notifications.js'
import { render } from '../ui/render.js'
import { startFarmInterval } from './buildingSystem.js'

export function saveGame() {
  saveState()
  notify('Partida guardada.')
}

export function loadGame() {
  if (!hasSavedGame()) {
    notify('No hay partida guardada.')
    return false
  }
  try {
    const saved = JSON.parse(localStorage.getItem('clientGameSave'))
    loadState(saved)
    const s = getState()
    if (s.buildings.farm >= 1) {
      startFarmInterval()
    }
    if (s.timers.gameStartTime && !s.gameStatus.won) {
      s.timers.timerIntervalId = setInterval(() => {
        render()
      }, 1000)
    }
    render()
    notify('Partida cargada.')
    return true
  } catch (e) {
    notify('Error al cargar la partida.')
    return false
  }
}

export function resetGame() {
  resetState()
  render()
  notify('Partida reiniciada.')
}
