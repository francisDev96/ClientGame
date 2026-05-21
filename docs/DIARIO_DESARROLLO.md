# Diario de desarrollo — Alquimia Victoriana

## Día 1 — Planteamiento y estructura base

- Definición de la temática: se mantiene la temática victoriana oscura del enunciado, con nombres como Alquimia, Almacén, Cabaña, Granja, Mercado, Establos, Molino y Taberna.
- Creación de la estructura del proyecto siguiendo el esquema modular recomendado: `/src/core`, `/src/systems`, `/src/ui`, `/src/data`, `/css`, `/assets`, `/docs`.
- Se elige Vite como entorno de desarrollo por su rapidez y soporte nativo para ES modules.
- Se crea el `index.html` con todos los paneles necesarios (recursos, acciones, edificios, mercado, acciones especiales, mensajes, victoria).
- Se implementa el CSS mobile-first con temática oscura, colores dorados y bordes definidos. Ancho máximo 480px, orientación vertical.

## Día 2 — Estado global y sistemas base

- Creación de `gameState.js` con el estado centralizado (recursos, edificios, desbloqueos, cooldowns, temporizadores).
- Creación de `constants.js` con todas las constantes del juego (fórmulas de cooldown, costes base, intervalos).
- Creación de `utils.js` con funciones auxiliares (número aleatorio, formato de tiempo).
- Definición de datos de edificios (`buildings.js`) y artículos de mercado (`marketItems.js`) como objetos exportables.
- Implementación del sistema de recursos (`resourceSystem.js`) con funciones `canAfford()`, `payCost()`, `addResource()`.
- Implementación del sistema de cooldowns (`cooldownSystem.js`) con gestión de temporizadores por clave.

## Día 3 — Renderizado y notificaciones

- Creación del sistema de renderizado (`render.js`) que actualiza toda la interfaz según el estado.
- Cada sección de la UI se renderiza condicionalmente según los desbloqueos.
- Implementación del sistema de notificaciones (`notifications.js`) con cola de últimos 5 mensajes.
- Implementación de la pantalla de victoria (`screens.js`) con recursos finales y tiempo total.

## Día 4 — Alquimia y desbloqueo de edificios

- Implementación del botón Alquimia con cooldown dinámico: `0.25s × monedas actuales`.
- Al alcanzar 2 monedas, se desbloquea el panel de edificios automáticamente mediante `checkUnlocks()`.
- El sistema de desbloqueos se centraliza en `victorySystem.js` para mantener la lógica limpia y no dispersa.

## Día 5 — Edificios principales

- Implementación del Almacén: cuesta 2 monedas, al construirse desbloquea recursos, Recoger, Cabaña, Granja y Mercado.
- Implementación de Cabaña: edificio repetible con coste incremental. Cada cabaña da 5 trabajadores y aumenta el coste en +5 monedas y +5 piedras.
- Implementación de Recoger: genera madera y piedra aleatoria entre 0 y `trabajadores + 2`, con cooldown de `45 - trabajadores` segundos (mínimo 5s).

## Día 6 — Granja, Mercado, Establos, Molino y Taberna

- Implementación de la Granja: inicia un `setInterval` que produce 1 trigo cada 25 segundos. Desbloquea Establos.
- Implementación del Mercado: desbloquea el panel de compras (cuero por 3 monedas, piedra por 1, madera por 1).
- Implementación de Establos: desbloquea la cría de caballos (2 cuero + 5 trigo → 1 caballo). Desbloquea Molino.
- Implementación del Molino: permite amasar pan (2 trigo + mínimo 10 trabajadores → 1 pan). Añade pan al mercado (15 monedas). Desbloquea Taberna.
- Implementación de la Taberna: victoria inmediata al construirla. Muestra pantalla con recursos finales y tiempo total.

## Problemas encontrados

1. **Cooldowns persistentes entre partidas**: al guardar/cargar, los cooldowns activos se pierden. Solución: reiniciar `cooldowns` al cargar partida.
2. **Intervalos de granja al cargar**: al restaurar una partida guardada, el intervalo de producción de trigo no se reiniciaba automáticamente. Solución: exportar `startFarmInterval()` y llamarlo desde `loadGame()` si la granja ya estaba construida.
3. **Timer duplicado**: iniciar el temporizador múltiples veces creaba intervalos duplicados. Solución: comprobar `timerIntervalId` antes de crear un nuevo intervalo.
4. **Almacén no visible**: el edificio Almacén no aparecía al alcanzar 2 monedas porque faltaba la propiedad `unlocked.warehouse`. Solución: añadir `s.unlocked.warehouse = true` en `checkUnlocks()`.

## Decisiones de diseño

- **Temática**: se mantiene la temática victoriana oscura sugerida en el enunciado.
- **25 segundos para trigo**: se usa la regla de 25 segundos (explicación principal) en lugar de 20 segundos (tabla).
- **2 cuero + 5 trigo para caballos**: se usa el coste de la tabla de edificios.
- **Pan en mercado como compra**: se interpreta la "venta de pan por 15 monedas" como que el mercado vende pan al jugador.
- **Mínimo 5s en cooldown de Recoger**: se añade protección para evitar cooldown negativo con muchos trabajadores.
- **Renderizado completo**: se opta por regenerar el HTML completo en cada `render()` para mantener la UI siempre sincronizada con el estado.
- **Event delegation**: se usa un solo listener de click en el documento para manejar todas las interacciones.

## Tecnologías usadas

- HTML5
- CSS3 (variables, flexbox, mobile-first)
- JavaScript (ES6 modules)
- Vite (entorno de desarrollo y build)
- LocalStorage (guardado de partida)

## Mejoras implementadas

- Guardado y carga manual de partida con LocalStorage.
- Guardado automático tras cada acción importante.
- Temporizador de partida que cuenta desde el primer click hasta la victoria.
- Pantalla de victoria con resumen de recursos y tiempo total.
- Diseño responsive con orientación vertical y botones táctiles grandes.
- Mensajes informativos con cola de últimos 5 mensajes.
- Cooldown visual en botones de Alquimia y Recoger.

## Mejoras pendientes (opcionales)

- Sonidos y efectos de audio.
- Animaciones y transiciones CSS.
- Iconos e imágenes para edificios y recursos.
- Desbloqueo progresivo del panel de mercado con animación.

## Conclusión

El juego "Alquimia Victoriana" se ha desarrollado siguiendo la especificación completa del plan de desarrollo. El flujo principal permite al jugador empezar desde cero, generar monedas con Alquimia, construir todos los edificios en orden, gestionar recursos y alcanzar la victoria construyendo la Taberna.

El código está organizado de forma modular con separación clara entre datos, lógica de negocio e interfaz de usuario. El proyecto compila sin errores con Vite y está preparado para ser empaquetado como APK mediante Capacitor o Cordova si se desea.
