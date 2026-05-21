import { SAVE_KEY } from './constants.js'

const defaultState = {
  resources: {
    coins: 0,
    stone: 0,
    wood: 0,
    workers: 0,
    wheat: 0,
    leather: 0,
    horses: 0,
    bread: 0
  },
  buildings: {
    warehouse: 0,
    cabin: 0,
    farm: 0,
    market: 0,
    stables: 0,
    mill: 0,
    tavern: 0
  },
  unlocked: {
    buildingsPanel: false,
    resourcesPanel: false,
    gatherButton: false,
    cabin: false,
    farm: false,
    market: false,
    marketPanel: false,
    stables: false,
    mill: false,
    tavern: false,
    horseBreeding: false,
    breadCrafting: false,
    panInMarket: false
  },
  cooldowns: {
    alchemy: false,
    gather: false
  },
  timers: {
    gameStartTime: null,
    gameEndTime: null,
    farmIntervalId: null,
    timerIntervalId: null
  },
  gameStatus: {
    started: false,
    won: false
  }
}

let state = null

export function getState() {
  if (!state) {
    state = JSON.parse(JSON.stringify(defaultState))
  }
  return state
}

export function resetState() {
  if (state && state.timers.farmIntervalId) {
    clearInterval(state.timers.farmIntervalId)
  }
  if (state && state.timers.timerIntervalId) {
    clearInterval(state.timers.timerIntervalId)
  }
  state = JSON.parse(JSON.stringify(defaultState))
}

export function loadState(saved) {
  if (state && state.timers.farmIntervalId) {
    clearInterval(state.timers.farmIntervalId)
  }
  if (state && state.timers.timerIntervalId) {
    clearInterval(state.timers.timerIntervalId)
  }
  state = JSON.parse(JSON.stringify(saved))
  state.cooldowns = { alchemy: false, gather: false }
  state.timers = {
    gameStartTime: saved.timers?.gameStartTime || null,
    gameEndTime: saved.timers?.gameEndTime || null,
    farmIntervalId: null,
    timerIntervalId: null
  }
}

export function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state))
  } catch (e) {
  }
}

export function hasSavedGame() {
  return localStorage.getItem(SAVE_KEY) !== null
}
