import { getState } from '../core/gameState.js'
import { formatTime } from '../core/utils.js'

export function showVictoryScreen() {
  const s = getState()
  const panel = document.getElementById('victory-panel')
  if (!panel) return

  let timeStr = ''
  if (s.timers.gameStartTime && s.timers.gameEndTime) {
    const elapsed = Math.floor((s.timers.gameEndTime - s.timers.gameStartTime) / 1000)
    timeStr = formatTime(elapsed)
  }

  panel.innerHTML = `
    <div class="victory-overlay">
      <div class="victory-content">
        <h2>¡Victoria!</h2>
        <p>Has construido la Taberna y has ganado la partida.</p>
        ${timeStr ? `<p>Tiempo total: ${timeStr}</p>` : ''}
        <p>Recursos finales:</p>
        <ul>
          <li>Monedas: ${s.resources.coins}</li>
          <li>Piedra: ${s.resources.stone}</li>
          <li>Madera: ${s.resources.wood}</li>
          <li>Trabajadores: ${s.resources.workers}</li>
          <li>Trigo: ${s.resources.wheat}</li>
          <li>Cuero: ${s.resources.leather}</li>
          <li>Caballos: ${s.resources.horses}</li>
          <li>Pan: ${s.resources.bread}</li>
        </ul>
        <button onclick="window.location.reload()">Nueva partida</button>
      </div>
    </div>
  `
  panel.style.display = 'block'
}
