# Plan de desarrollo detallado — Juego incremental móvil

> Documento preparado para adjuntar a un agente de desarrollo tipo Codex, Cursor, Claude Code u OpenCode.  
> Objetivo: transformar el enunciado original del trabajo en una especificación técnica completa, accionable y dividida en tareas.

---

## 0. Resumen del proyecto

Se debe desarrollar un juego sencillo para móvil/tablet en orientación vertical utilizando principalmente **HTML, CSS y JavaScript**. El juego será de tipo incremental/clicker: el usuario empieza generando monedas mediante un botón inicial, desbloquea edificios, obtiene recursos, construye nuevos elementos y finalmente gana la partida al construir la **Taberna**.

La temática visual puede ser libre. El enunciado usa como ejemplo una temática victoriana oscura con nombres como `Alquimia`, `Almacén`, `Cabaña`, `Granja`, `Mercado`, `Establos`, `Molino` y `Taberna`. Se puede mantener esa temática o sustituirla por otra, siempre que se respete la lógica funcional.

La aplicación debe funcionar correctamente en dispositivos móviles y poder convertirse posteriormente en APK.

---

## 1. Objetivos principales

1. Crear una aplicación/juego móvil en vertical.
2. Usar HTML, CSS y JavaScript como base tecnológica.
3. Implementar un sistema de recursos: monedas, piedra, madera, trabajadores, trigo, cuero, caballos y pan.
4. Implementar edificios con costes, desbloqueos y efectos.
5. Implementar botones de acción con tiempos de espera o cooldown.
6. Implementar un sistema de mercado para comprar recursos.
7. Implementar una condición de victoria: construir la Taberna.
8. Mantener código claro, simple, legible y bien comentado.
9. Preparar el proyecto para poder ser empaquetado como APK.
10. Documentar el proceso en un diario de desarrollo.

---

## 2. Restricciones y criterios generales

### 2.1. Tecnologías obligatorias o recomendadas

Tecnologías base:

- HTML5
- CSS3
- JavaScript

Tecnologías opcionales:

- Vite para entorno de desarrollo moderno.
- LocalStorage para guardar/cargar partida.
- Capacitor o Cordova para generar APK.
- Librerías ligeras de audio o animación si se desea.

No se recomienda usar frameworks complejos si no son necesarios. El enunciado valora la simplicidad, eficiencia y claridad del código.

### 2.2. Dispositivo objetivo

La aplicación debe estar pensada para:

- Móvil o tablet.
- Orientación vertical.
- Interacción táctil.
- Pantalla estrecha.

La interfaz debe ser responsive, usable y clara en resoluciones móviles.

### 2.3. Calidad de código

El código debe cumplir:

- Nombres de variables explicativos.
- Funciones pequeñas y claras.
- Comentarios útiles donde la lógica lo necesite.
- Sangrado correcto.
- Separación entre datos, lógica y UI.
- Evitar código muerto, incompleto o roto.
- Si algo no funciona, debe eliminarse o comentarse para que no perjudique la ejecución del resto.

---

## 3. Estructura recomendada del proyecto

Se recomienda esta estructura:

```txt
/juego-incremental
│
├── index.html
├── README.md
│
├── /src
│   ├── main.js
│   ├── /core
│   │   ├── gameState.js
│   │   ├── constants.js
│   │   └── utils.js
│   │
│   ├── /systems
│   │   ├── resourceSystem.js
│   │   ├── buildingSystem.js
│   │   ├── marketSystem.js
│   │   ├── cooldownSystem.js
│   │   ├── saveSystem.js
│   │   └── victorySystem.js
│   │
│   ├── /ui
│   │   ├── render.js
│   │   ├── notifications.js
│   │   └── screens.js
│   │
│   └── /data
│       ├── buildings.js
│       ├── resources.js
│       └── marketItems.js
│
├── /assets
│   ├── /img
│   ├── /icons
│   └── /audio
│
├── /css
│   └── styles.css
│
└── /docs
    ├── DIARIO_DESARROLLO.md
    ├── PLAN_DESARROLLO.md
    └── REGLAS_JUEGO.md
```

Si se prefiere una versión más simple, se puede usar:

```txt
/index.html
/css/styles.css
/js/main.js
/assets
/docs
```

Pero para un agente de desarrollo es mejor la estructura modular.

---

## 4. Modelo de datos principal

El juego debe tener un estado centralizado. Ejemplo recomendado:

```js
const gameState = {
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
    breadCrafting: false
  },

  cooldowns: {
    alchemy: false,
    gather: false
  },

  timers: {
    gameStartTime: null,
    gameEndTime: null,
    farmIntervalId: null
  },

  gameStatus: {
    started: false,
    won: false
  }
};
```

Los nombres internos pueden cambiarse, pero la lógica debe conservarse.

---

## 5. Recursos del juego

El jugador puede tener los siguientes recursos:

| Recurso | Nombre interno recomendado | Cómo se consigue | Uso principal |
|---|---|---|---|
| Moneda | `coins` | Botón Alquimia | Comprar recursos y construir edificios |
| Piedra | `stone` | Botón Recoger o mercado | Construir edificios |
| Madera | `wood` | Botón Recoger o mercado | Construir edificios |
| Trabajadores | `workers` | Construyendo Cabañas | Mejorar recolección y requisito para pan |
| Trigo | `wheat` | Granja automáticamente | Crear pan y criar caballos |
| Cuero | `leather` | Mercado | Criar caballos |
| Caballos | `horses` | Establos | Construir Molino y Taberna |
| Pan | `bread` | Molino | Construir Taberna |

---

## 6. Flujo general del juego

### 6.1. Estado inicial

Al iniciar una partida nueva:

- Recursos a 0.
- Edificios construidos a 0.
- Solo debe estar visible el botón **Alquimia**.
- No debe estar visible el panel de edificios.
- No debe estar visible el panel de recursos avanzado.
- No debe estar visible el botón **Recoger**.
- No debe estar visible el mercado.
- No debe estar visible ningún botón de fabricación especial.

### 6.2. Progresión esperada

1. El jugador pulsa **Alquimia** para generar monedas.
2. Al llegar a 2 monedas, se desbloquea el botón/panel **Edificios**.
3. El jugador construye **Almacén** por 2 monedas.
4. Al construir el Almacén:
   - Se muestra el marcador de recursos.
   - Se desbloquea el botón **Recoger**.
   - Se desbloquean los edificios: Cabaña, Granja y Mercado.
5. El jugador construye Cabañas para obtener trabajadores.
6. El jugador usa Recoger para obtener piedra y madera.
7. El jugador construye Granja para generar trigo automáticamente.
8. El jugador construye Mercado para comprar cuero, piedra y madera.
9. El jugador construye Establos para criar caballos.
10. El jugador construye Molino para crear pan.
11. El jugador construye Taberna.
12. Al construir la Taberna, el jugador gana.

---

## 7. Sistema de monedas: botón Alquimia

### 7.1. Descripción funcional

El botón **Alquimia** es la primera acción disponible en el juego.

Cada vez que el jugador pulsa el botón:

1. Se genera 1 moneda.
2. Se actualiza el contador de monedas.
3. El botón entra en espera/cooldown.
4. El tiempo de espera depende del número actual de monedas.

### 7.2. Fórmula de cooldown

```txt
cooldownAlquimia = 0.25 segundos × número actual de monedas
```

Ejemplos:

| Monedas actuales tras pulsar | Cooldown |
|---:|---:|
| 1 | 0.25 s |
| 2 | 0.50 s |
| 4 | 1.00 s |
| 10 | 2.50 s |
| 20 | 5.00 s |

### 7.3. Reglas importantes

- Durante el cooldown, el botón debe estar desactivado.
- El usuario debe recibir feedback visual.
- Se recomienda mostrar texto tipo:
  - `Alquimia disponible`
  - `Esperando 1.25s...`
- El cooldown debe calcularse después de sumar la moneda, usando las monedas actuales.
- Si el jugador tiene 0 monedas y pulsa por primera vez, queda con 1 moneda y espera 0.25 segundos.

### 7.4. Criterios de aceptación

- Al pulsar Alquimia se suma exactamente 1 moneda.
- El contador de monedas se actualiza inmediatamente.
- El botón se bloquea durante el tiempo correcto.
- El botón vuelve a activarse al terminar el cooldown.
- Al alcanzar 2 monedas se desbloquea el panel de edificios.

---

## 8. Sistema de edificios

Los edificios son construcciones que modifican el estado del juego, desbloquean nuevas funciones o generan recursos.

### 8.1. Tabla completa de edificios

| Edificio | Nombre interno | Coste | Puede repetirse | Efecto |
|---|---|---|---|---|
| Almacén | `warehouse` | 2 monedas | No | Desbloquea recursos, Recoger, Cabaña, Granja y Mercado |
| Cabaña | `cabin` | 6 monedas + 6 piedras inicialmente | Sí | Añade 5 trabajadores. Su coste aumenta cada vez |
| Granja | `farm` | 8 monedas + 9 piedras + 5 maderas | No | Genera trigo automáticamente. Desbloquea Establos |
| Mercado | `market` | 8 piedras + 9 maderas | No | Abre panel de mercado |
| Establos | `stables` | 8 monedas + 10 maderas + 5 trigos | No | Permite criar caballos. Desbloquea Molino |
| Molino | `mill` | 5 monedas + 8 piedras + 3 caballos | No | Permite transformar trigo en pan. Desbloquea Taberna |
| Taberna | `tavern` | 10 monedas + 7 maderas + 9 piedras + 3 caballos + 10 panes | No | Victoria |

---

## 9. Edificio: Almacén

### 9.1. Coste

```txt
2 monedas
```

### 9.2. Requisitos

- Tener al menos 2 monedas.
- El panel de edificios debe estar desbloqueado.
- No haber construido ya un Almacén.

### 9.3. Efectos al construir

Al construir el Almacén:

1. Restar 2 monedas.
2. Incrementar `buildings.warehouse` a 1.
3. Desbloquear panel de recursos.
4. Desbloquear botón **Recoger**.
5. Desbloquear edificio **Cabaña**.
6. Desbloquear edificio **Granja**.
7. Desbloquear edificio **Mercado**.
8. Mostrar mensaje de feedback:
   - `Has construido el Almacén. Ahora puedes recoger recursos.`

### 9.4. Criterios de aceptación

- No permite construir si faltan monedas.
- No permite construir más de una vez.
- Tras construirse, aparecen los recursos y el botón Recoger.
- Tras construirse, se pueden ver Cabaña, Granja y Mercado.

---

## 10. Edificio: Cabaña

### 10.1. Coste inicial

```txt
6 monedas
6 piedras
```

### 10.2. Repetición

La Cabaña es el único edificio claramente repetible.

Cada Cabaña construida:

- Añade 5 trabajadores.
- Aumenta el coste de la siguiente Cabaña.

### 10.3. Incremento de coste

Cada vez que se compra una Cabaña, la siguiente cuesta:

```txt
+5 monedas
+5 piedras
```

Fórmula recomendada:

```js
cabinCost = {
  coins: 6 + (cabinsBuilt * 5),
  stone: 6 + (cabinsBuilt * 5)
};
```

Ejemplos:

| Cabañas ya construidas | Coste siguiente Cabaña |
|---:|---:|
| 0 | 6 monedas + 6 piedras |
| 1 | 11 monedas + 11 piedras |
| 2 | 16 monedas + 16 piedras |
| 3 | 21 monedas + 21 piedras |

### 10.4. Efectos

Al construir una Cabaña:

1. Restar monedas y piedras según coste actual.
2. Sumar 1 a `buildings.cabin`.
3. Sumar 5 a `resources.workers`.
4. Recalcular el coste de la siguiente Cabaña.
5. Actualizar UI.
6. Mostrar mensaje:
   - `Has construido una Cabaña. +5 trabajadores.`

### 10.5. Criterios de aceptación

- Puede construirse varias veces.
- Cada construcción suma exactamente 5 trabajadores.
- El coste aumenta correctamente.
- No se puede construir si faltan recursos.

---

## 11. Edificio: Granja

### 11.1. Coste

```txt
8 monedas
9 piedras
5 maderas
```

### 11.2. Requisitos

- Almacén construido.
- Recursos suficientes.
- No haber construido ya la Granja.

### 11.3. Efectos

Al construir la Granja:

1. Restar coste.
2. Marcar Granja como construida.
3. Iniciar producción automática de trigo.
4. Desbloquear Establos.
5. Mostrar mensaje:
   - `Has construido la Granja. Ahora produces trigo automáticamente.`

### 11.4. Producción automática

Regla principal del enunciado:

```txt
+1 trigo cada 25 segundos
```

Nota: en una tabla del documento aparece `20 segundos`, pero en la explicación principal aparece `25 segundos`. Para evitar contradicciones, usar **25 segundos** como valor recomendado, salvo que el profesor indique lo contrario.

### 11.5. Implementación recomendada

Usar `setInterval`:

```js
farmIntervalId = setInterval(() => {
  resources.wheat += 1;
  render();
  notify('La granja ha producido 1 trigo.');
}, 25000);
```

### 11.6. Criterios de aceptación

- La Granja solo se puede construir una vez.
- Al construirla, empieza la producción automática.
- Cada 25 segundos se suma 1 trigo.
- El trigo se refleja en la interfaz.
- Establos aparece como edificio disponible.

---

## 12. Edificio: Mercado

### 12.1. Coste

```txt
8 piedras
9 maderas
```

### 12.2. Requisitos

- Almacén construido.
- Recursos suficientes.
- No haber construido ya el Mercado.

### 12.3. Efectos

Al construir Mercado:

1. Restar coste.
2. Marcar Mercado como construido.
3. Desbloquear panel de Mercado.
4. Mostrar compras iniciales:
   - Cuero por 3 monedas.
   - Piedra por 1 moneda.
   - Madera por 1 moneda.
5. Mostrar mensaje:
   - `Has construido el Mercado. Ahora puedes comprar recursos.`

### 12.4. Criterios de aceptación

- No permite construir si faltan recursos.
- Una vez construido, aparece el panel Mercado.
- El panel Mercado permite comprar cuero, piedra y madera.

---

## 13. Edificio: Establos

### 13.1. Coste

```txt
8 monedas
10 maderas
5 trigos
```

### 13.2. Requisitos

- Granja construida.
- Recursos suficientes.
- No haber construido ya Establos.

### 13.3. Efectos

Al construir Establos:

1. Restar coste.
2. Marcar Establos como construidos.
3. Desbloquear acción **Criar caballo**.
4. Desbloquear edificio **Molino**.
5. Mostrar mensaje:
   - `Has construido los Establos. Ahora puedes criar caballos.`

### 13.4. Criar caballos

El enunciado indica que, al tener Establos, el jugador puede criar caballos.

Coste indicado en la tabla:

```txt
2 cuero
5 trigos
```

En otra parte del documento aparece una referencia a 10 trigos para caballos. Para mantener coherencia con la tabla de edificios, usar como regla recomendada:

```txt
Criar 1 caballo = 2 cuero + 5 trigo
```

Si el profesor exige la otra versión, cambiar a:

```txt
Criar 1 caballo = 2 cuero + 10 trigo
```

### 13.5. Criterios de aceptación

- Establos solo se construye una vez.
- Al construirlo aparece la acción de criar caballo.
- Criar caballo resta los recursos necesarios.
- Criar caballo suma 1 caballo.
- Si faltan cuero o trigo, no se permite criar.

---

## 14. Edificio: Molino

### 14.1. Coste

```txt
5 monedas
8 piedras
3 caballos
```

### 14.2. Requisitos

- Establos construidos.
- Recursos suficientes.
- No haber construido ya Molino.

### 14.3. Efectos

Al construir Molino:

1. Restar coste.
2. Marcar Molino como construido.
3. Desbloquear acción **Amasar pan**.
4. Añadir al mercado la venta/compra de pan por 15 monedas, según interpretación.
5. Desbloquear edificio **Taberna**.
6. Mostrar mensaje:
   - `Has construido el Molino. Ahora puedes amasar pan.`

### 14.4. Fabricar pan

Regla:

```txt
1 pan = 2 trigos
```

Requisito adicional:

```txt
Tener como mínimo 10 trabajadores
```

Importante:

- Los trabajadores no se consumen al hacer pan.
- Solo actúan como requisito mínimo.
- El trigo sí se consume.

### 14.5. Venta o compra de pan en mercado

El enunciado dice: `se añadirá al mercado la venta de una unidad de pan por 15 monedas`.

Esto puede interpretarse de dos formas:

1. El jugador compra 1 pan por 15 monedas.
2. El jugador vende 1 pan y recibe 15 monedas.

Para un juego incremental equilibrado, se recomienda implementar como **comprar pan por 15 monedas** solo si se quiere facilitar la victoria. Sin embargo, la frase `venta de una unidad de pan por 15 monedas` puede entenderse como que el mercado vende pan al jugador.

Regla recomendada para implementar:

```txt
Comprar 1 pan en Mercado = 15 monedas
```

Además, mantener la fabricación de pan en el Molino:

```txt
Amasar 1 pan = 2 trigo + mínimo 10 trabajadores
```

### 14.6. Criterios de aceptación

- Molino solo se construye una vez.
- Permite crear pan si se tienen al menos 10 trabajadores y 2 trigos.
- Al crear pan, se restan 2 trigos y se suma 1 pan.
- Desbloquea Taberna.

---

## 15. Edificio: Taberna

### 15.1. Coste

```txt
10 monedas
7 maderas
9 piedras
3 caballos
10 panes
```

### 15.2. Requisitos

- Molino construido.
- Recursos suficientes.
- No haber ganado ya.

### 15.3. Efectos

Al construir la Taberna:

1. Restar coste.
2. Marcar Taberna como construida.
3. Marcar `gameStatus.won = true`.
4. Detener acciones innecesarias o bloquear botones.
5. Registrar tiempo final si hay temporizador.
6. Mostrar pantalla o modal de victoria.
7. Mostrar mensaje:
   - `¡Has construido la Taberna y has ganado la partida!`

### 15.4. Criterios de aceptación

- El juego detecta la victoria inmediatamente.
- Se muestra un mensaje claro de victoria.
- No se puede construir la Taberna más de una vez.
- Si hay contador de tiempo, muestra duración total de partida.

---

## 16. Sistema de recolección: botón Recoger

### 16.1. Desbloqueo

El botón **Recoger** se desbloquea al construir el Almacén.

### 16.2. Función

Al pulsar Recoger:

- Se genera madera aleatoria.
- Se genera piedra aleatoria.
- El botón entra en cooldown.

### 16.3. Fórmula de recursos

El documento indica:

```txt
Cantidad aleatoria entre 0 y número de trabajadores + 2
```

Regla recomendada:

```js
max = workers + 2;
woodGained = randomInteger(0, max);
stoneGained = randomInteger(0, max);
```

Ambos recursos pueden tener cantidades diferentes.

Ejemplo con 5 trabajadores:

```txt
max = 5 + 2 = 7
madera aleatoria entre 0 y 7
piedra aleatoria entre 0 y 7
```

### 16.4. Cooldown

El documento indica:

```txt
45 - número de trabajadores segundos
```

Regla:

```js
gatherCooldown = 45 - workers;
```

### 16.5. Protección recomendada

Si el jugador tiene muchos trabajadores, el cooldown podría llegar a 0 o ser negativo. Para evitar errores:

```js
gatherCooldown = Math.max(5, 45 - workers);
```

Esto garantiza un mínimo de 5 segundos. Si se quiere respetar literalmente el enunciado, no aplicar mínimo, pero es más seguro ponerlo.

### 16.6. Criterios de aceptación

- Recoger no aparece hasta construir Almacén.
- Al pulsar, suma madera y piedra.
- La cantidad está dentro del rango correcto.
- El botón se desactiva durante el cooldown.
- El cooldown se reduce al tener más trabajadores.
- El usuario recibe feedback con los recursos obtenidos.

---

## 17. Sistema de mercado

### 17.1. Desbloqueo

El mercado aparece cuando se construye el edificio Mercado.

### 17.2. Productos iniciales

| Producto | Coste | Resultado |
|---|---:|---:|
| Cuero | 3 monedas | +1 cuero |
| Piedra | 1 moneda | +1 piedra |
| Madera | 1 moneda | +1 madera |

### 17.3. Producto desbloqueado tras Molino

| Producto | Coste | Resultado |
|---|---:|---:|
| Pan | 15 monedas | +1 pan |

### 17.4. Reglas de compra

Para cualquier compra:

1. Comprobar si el jugador tiene recursos suficientes.
2. Si tiene suficientes:
   - Restar coste.
   - Sumar recurso comprado.
   - Actualizar UI.
   - Mostrar mensaje positivo.
3. Si no tiene suficientes:
   - No modificar recursos.
   - Mostrar mensaje de error o aviso.

### 17.5. Mensajes recomendados

- `Has comprado 1 cuero por 3 monedas.`
- `Has comprado 1 piedra por 1 moneda.`
- `Has comprado 1 madera por 1 moneda.`
- `No tienes monedas suficientes.`

### 17.6. Criterios de aceptación

- No permite comprar sin monedas suficientes.
- Resta correctamente las monedas.
- Suma correctamente el recurso comprado.
- El producto Pan solo aparece tras construir Molino.

---

## 18. Sistema de desbloqueos

### 18.1. Tabla de desbloqueos

| Evento | Desbloquea |
|---|---|
| Llegar a 2 monedas | Botón/panel Edificios |
| Construir Almacén | Recursos, Recoger, Cabaña, Granja, Mercado |
| Construir Granja | Establos |
| Construir Mercado | Panel Mercado |
| Construir Establos | Criar caballos, Molino |
| Construir Molino | Amasar pan, Pan en Mercado, Taberna |
| Construir Taberna | Victoria |

### 18.2. Función recomendada

Crear una función central:

```js
function checkUnlocks() {
  if (resources.coins >= 2) {
    unlocked.buildingsPanel = true;
  }

  if (buildings.warehouse >= 1) {
    unlocked.resourcesPanel = true;
    unlocked.gatherButton = true;
    unlocked.cabin = true;
    unlocked.farm = true;
    unlocked.market = true;
  }

  if (buildings.farm >= 1) {
    unlocked.stables = true;
  }

  if (buildings.market >= 1) {
    unlocked.marketPanel = true;
  }

  if (buildings.stables >= 1) {
    unlocked.horseBreeding = true;
    unlocked.mill = true;
  }

  if (buildings.mill >= 1) {
    unlocked.breadCrafting = true;
    unlocked.tavern = true;
  }
}
```

Llamar a `checkUnlocks()` después de cada acción importante.

---

## 19. Interfaz de usuario

### 19.1. Pantalla principal

Debe incluir:

- Título del juego.
- Botón Alquimia.
- Contador de monedas.
- Botón o sección de Edificios cuando esté desbloqueado.
- Botón Recoger cuando esté desbloqueado.
- Zona de mensajes informativos.
- Panel de recursos cuando esté desbloqueado.

### 19.2. Panel de recursos

Mostrar solo cuando se construya el Almacén.

Recursos a mostrar:

- Monedas
- Piedra
- Madera
- Trabajadores
- Trigo
- Cuero
- Caballos
- Pan

### 19.3. Panel de edificios

Mostrar edificios disponibles según desbloqueo.

Cada edificio debe mostrar:

- Nombre.
- Coste.
- Descripción.
- Estado:
  - Bloqueado.
  - Disponible.
  - Construido.
- Botón Construir.

### 19.4. Panel de mercado

Mostrar solo tras construir Mercado.

Cada producto debe mostrar:

- Nombre del recurso.
- Coste.
- Botón Comprar.

### 19.5. Panel de acciones especiales

Acciones especiales:

- Criar caballo, tras Establos.
- Amasar pan, tras Molino.

### 19.6. Zona informativa

Crear una zona visible para mensajes:

```txt
Has comprado cuero.
No tienes suficientes piedras.
La granja ha producido 1 trigo.
Has construido el Molino.
```

Recomendación:

- Guardar los últimos 3-5 mensajes.
- Mostrar el mensaje más reciente arriba.

---

## 20. Diseño visual y responsive

### 20.1. Requisitos visuales

- Diseño vertical.
- Botones grandes y cómodos para móvil.
- Contraste suficiente.
- Tipografía legible.
- Separación entre paneles.
- Evitar saturar la pantalla.

### 20.2. CSS recomendado

Usar variables:

```css
:root {
  --color-bg: #111;
  --color-panel: #1d1d1d;
  --color-text: #f2f2f2;
  --color-primary: #b48a3c;
  --color-danger: #b23b3b;
  --spacing: 1rem;
  --radius: 12px;
}
```

### 20.3. Layout recomendado

```txt
[ Título ]
[ Recursos principales ]
[ Botón Alquimia ]
[ Botón Recoger ]
[ Panel Edificios ]
[ Panel Mercado ]
[ Acciones especiales ]
[ Mensajes ]
```

### 20.4. Estados de botones

Los botones deben diferenciar:

- Disponible.
- Desactivado por recursos insuficientes.
- Desactivado por cooldown.
- Construido.

---

## 21. Guardar y cargar partida

Esta mejora es opcional, pero recomendable.

### 21.1. Guardar partida

Usar LocalStorage:

```js
localStorage.setItem('incrementalGameSave', JSON.stringify(gameState));
```

### 21.2. Cargar partida

```js
const savedGame = localStorage.getItem('incrementalGameSave');
if (savedGame) {
  gameState = JSON.parse(savedGame);
}
```

### 21.3. Botones recomendados

- Guardar partida.
- Cargar partida.
- Reiniciar partida.

### 21.4. Guardado automático

Guardar automáticamente después de acciones importantes:

- Al generar moneda.
- Al recoger recursos.
- Al construir edificio.
- Al comprar en mercado.
- Al fabricar pan/caballo.

---

## 22. Temporizador de partida

Mejora opcional.

### 22.1. Función

Contar el tiempo desde el inicio hasta la victoria.

### 22.2. Inicio

El tiempo empieza cuando:

- Carga la partida nueva, o
- El jugador pulsa por primera vez Alquimia.

Recomendado: iniciar al primer click en Alquimia.

### 22.3. Fin

El tiempo se detiene al construir Taberna.

### 22.4. Mostrar

Mostrar:

```txt
Tiempo: 00:12:45
```

Al ganar:

```txt
Has ganado en 00:34:12
```

---

## 23. Audio y efectos

Mejora opcional.

### 23.1. Sonidos recomendados

- Click Alquimia.
- Construcción completada.
- Compra en mercado.
- Error por recursos insuficientes.
- Victoria.

### 23.2. Reglas

- El audio no debe ser molesto.
- Debe existir opción para activar/desactivar sonido.
- No debe bloquear la funcionalidad principal si falla un archivo de audio.

---

## 24. Diario de desarrollo

El proyecto debe incluir un diario escrito.

Archivo recomendado:

```txt
/docs/DIARIO_DESARROLLO.md
```

### 24.1. Contenido obligatorio recomendado

El diario debe explicar:

1. Idea inicial del juego.
2. Temática elegida.
3. Tecnologías usadas y motivo.
4. Estructura del proyecto.
5. Desarrollo por fases o días.
6. Problemas encontrados.
7. Soluciones aplicadas.
8. Recursos externos usados.
9. Decisiones de diseño.
10. Mejoras implementadas.
11. Mejoras pendientes.
12. Conclusión personal.

### 24.2. Formato sugerido

```md
# Diario de desarrollo

## Día 1 — Planteamiento inicial
- Definición de temática.
- Creación de estructura HTML/CSS/JS.
- Primer problema encontrado.

## Día 2 — Sistema de monedas
- Implementación de Alquimia.
- Cálculo de cooldown.
- Pruebas realizadas.

## Día 3 — Edificios
...
```

### 24.3. Importante

No llenar el diario copiando grandes bloques de código sin explicación.

Se pueden incluir pequeños fragmentos de código solo cuando ayuden a explicar una solución.

---

## 25. Backlog detallado para el agente

A continuación se listan tareas preparadas para que un agente de desarrollo pueda ejecutarlas secuencialmente.

---

# EPIC 1 — Preparación del proyecto

## Tarea 1.1 — Crear estructura base

Crear los archivos y carpetas principales.

### Archivos mínimos

```txt
index.html
/css/styles.css
/src/main.js
/docs/DIARIO_DESARROLLO.md
```

### Criterios de aceptación

- `index.html` carga correctamente.
- `styles.css` se enlaza correctamente.
- `main.js` se enlaza correctamente.
- No hay errores en consola.

---

## Tarea 1.2 — Crear HTML inicial

El HTML debe incluir contenedores para:

- Título.
- Recursos.
- Acciones principales.
- Edificios.
- Mercado.
- Acciones especiales.
- Mensajes.
- Victoria.

### IDs recomendados

```html
<div id="app">
  <header id="game-header"></header>
  <section id="resources-panel"></section>
  <section id="main-actions"></section>
  <section id="buildings-panel"></section>
  <section id="market-panel"></section>
  <section id="special-actions-panel"></section>
  <section id="messages-panel"></section>
  <section id="victory-panel"></section>
</div>
```

---

## Tarea 1.3 — Crear estilos base responsive

Implementar CSS mobile-first.

### Criterios

- Ancho máximo recomendado: 480px.
- Centrado en pantallas grandes.
- Botones táctiles grandes.
- Paneles visualmente separados.

---

# EPIC 2 — Estado global y renderizado

## Tarea 2.1 — Crear estado inicial

Definir `gameState` con recursos, edificios, desbloqueos, cooldowns, timers y estado de victoria.

## Tarea 2.2 — Crear función `render()`

`render()` debe actualizar toda la UI según el estado actual.

Debe renderizar:

- Recursos visibles.
- Botones disponibles.
- Edificios desbloqueados.
- Mercado desbloqueado.
- Acciones especiales.
- Estado de victoria.

## Tarea 2.3 — Crear función `notify(message)`

Debe añadir mensajes informativos a la UI.

---

# EPIC 3 — Alquimia

## Tarea 3.1 — Crear botón Alquimia

Añadir botón visible desde el inicio.

## Tarea 3.2 — Implementar generación de monedas

Al pulsar:

- Sumar 1 moneda.
- Comprobar desbloqueos.
- Renderizar UI.
- Activar cooldown.

## Tarea 3.3 — Implementar cooldown dinámico

Fórmula:

```txt
0.25 segundos × monedas actuales
```

## Tarea 3.4 — Desbloquear edificios al llegar a 2 monedas

Cuando `coins >= 2`, mostrar panel o botón de edificios.

---

# EPIC 4 — Construcción de edificios

## Tarea 4.1 — Crear función genérica `canAfford(cost)`

Debe recibir un objeto de costes y devolver `true` o `false`.

Ejemplo:

```js
canAfford({ coins: 2 })
```

## Tarea 4.2 — Crear función `payCost(cost)`

Debe restar recursos del estado.

## Tarea 4.3 — Crear función `buildBuilding(buildingId)`

Debe gestionar construcción según edificio.

## Tarea 4.4 — Implementar Almacén

Coste: 2 monedas.  
Efecto: desbloquea recursos, Recoger, Cabaña, Granja y Mercado.

## Tarea 4.5 — Implementar Cabaña

Coste inicial: 6 monedas + 6 piedras.  
Efecto: +5 trabajadores.  
Coste aumenta +5 monedas y +5 piedras por cada Cabaña construida.

## Tarea 4.6 — Implementar Granja

Coste: 8 monedas + 9 piedras + 5 maderas.  
Efecto: +1 trigo cada 25 segundos. Desbloquea Establos.

## Tarea 4.7 — Implementar Mercado

Coste: 8 piedras + 9 maderas.  
Efecto: desbloquea panel de mercado.

## Tarea 4.8 — Implementar Establos

Coste: 8 monedas + 10 maderas + 5 trigos.  
Efecto: desbloquea criar caballos y Molino.

## Tarea 4.9 — Implementar Molino

Coste: 5 monedas + 8 piedras + 3 caballos.  
Efecto: desbloquea crear pan y Taberna.

## Tarea 4.10 — Implementar Taberna

Coste: 10 monedas + 7 maderas + 9 piedras + 3 caballos + 10 panes.  
Efecto: victoria.

---

# EPIC 5 — Recolección

## Tarea 5.1 — Crear botón Recoger

Solo visible tras construir Almacén.

## Tarea 5.2 — Implementar obtención aleatoria

Al pulsar:

```txt
madera aleatoria entre 0 y trabajadores + 2
piedra aleatoria entre 0 y trabajadores + 2
```

## Tarea 5.3 — Implementar cooldown

```txt
45 - trabajadores segundos
```

Recomendado:

```txt
mínimo 5 segundos
```

## Tarea 5.4 — Mostrar feedback

Ejemplo:

```txt
Has recogido 4 madera y 2 piedra.
```

---

# EPIC 6 — Mercado

## Tarea 6.1 — Crear panel Mercado

Solo visible tras construir Mercado.

## Tarea 6.2 — Implementar compra de cuero

Coste: 3 monedas.  
Resultado: +1 cuero.

## Tarea 6.3 — Implementar compra de piedra

Coste: 1 moneda.  
Resultado: +1 piedra.

## Tarea 6.4 — Implementar compra de madera

Coste: 1 moneda.  
Resultado: +1 madera.

## Tarea 6.5 — Implementar compra de pan tras Molino

Coste: 15 monedas.  
Resultado: +1 pan.

---

# EPIC 7 — Acciones especiales

## Tarea 7.1 — Criar caballo

Disponible tras construir Establos.

Coste recomendado:

```txt
2 cuero + 5 trigo
```

Resultado:

```txt
+1 caballo
```

## Tarea 7.2 — Amasar pan

Disponible tras construir Molino.

Coste:

```txt
2 trigo
```

Requisito:

```txt
mínimo 10 trabajadores
```

Resultado:

```txt
+1 pan
```

---

# EPIC 8 — Victoria

## Tarea 8.1 — Detectar construcción de Taberna

Cuando la Taberna se construye:

- Marcar juego como ganado.
- Mostrar pantalla de victoria.
- Detener temporizador.

## Tarea 8.2 — Crear pantalla de victoria

Debe mostrar:

- Mensaje de victoria.
- Recursos finales.
- Tiempo total si existe.
- Botón reiniciar partida.

---

# EPIC 9 — Guardado y carga

## Tarea 9.1 — Guardar manualmente

Crear botón Guardar.

## Tarea 9.2 — Cargar manualmente

Crear botón Cargar.

## Tarea 9.3 — Guardado automático

Guardar tras cada acción importante.

## Tarea 9.4 — Reiniciar partida

Borrar LocalStorage y restaurar estado inicial.

---

# EPIC 10 — Mejoras opcionales

## Tarea 10.1 — Temporizador de partida

Contar tiempo hasta victoria.

## Tarea 10.2 — Sonidos

Añadir efectos de audio.

## Tarea 10.3 — Música de fondo

Añadir música con botón de activar/desactivar.

## Tarea 10.4 — Animaciones

Añadir transiciones suaves.

## Tarea 10.5 — Mejorar diseño visual

Añadir iconos, imágenes, fondos o temática personalizada.

---

## 26. Reglas de validación general

Cada acción del juego debe seguir esta secuencia:

1. Comprobar si la acción está desbloqueada.
2. Comprobar si el juego no está ganado.
3. Comprobar recursos necesarios.
4. Restar costes si procede.
5. Aplicar efectos.
6. Comprobar nuevos desbloqueos.
7. Actualizar interfaz.
8. Guardar partida si está implementado.
9. Mostrar mensaje informativo.

---

## 27. Casos de prueba manuales

### Caso 1 — Inicio correcto

1. Abrir juego.
2. Ver solo botón Alquimia.
3. Confirmar recursos iniciales a 0.

Resultado esperado: no hay edificios ni mercado visibles.

### Caso 2 — Alquimia

1. Pulsar Alquimia.
2. Confirmar +1 moneda.
3. Confirmar cooldown.
4. Repetir hasta 2 monedas.

Resultado esperado: aparece panel Edificios.

### Caso 3 — Construir Almacén

1. Tener 2 monedas.
2. Construir Almacén.

Resultado esperado:

- Monedas bajan a 0.
- Aparece Recoger.
- Aparecen Cabaña, Granja y Mercado.

### Caso 4 — Recoger recursos

1. Construir Almacén.
2. Pulsar Recoger.

Resultado esperado:

- Suma piedra y madera aleatoria.
- Botón entra en cooldown.

### Caso 5 — Construir Cabaña

1. Conseguir 6 monedas y 6 piedras.
2. Construir Cabaña.

Resultado esperado:

- +5 trabajadores.
- Siguiente Cabaña cuesta 11 monedas y 11 piedras.

### Caso 6 — Construir Granja

1. Conseguir recursos necesarios.
2. Construir Granja.

Resultado esperado:

- Se genera trigo automáticamente cada 25 segundos.
- Se desbloquean Establos.

### Caso 7 — Construir Mercado

1. Conseguir 8 piedras y 9 maderas.
2. Construir Mercado.

Resultado esperado:

- Aparece panel Mercado.
- Se puede comprar cuero, piedra y madera.

### Caso 8 — Criar caballo

1. Construir Establos.
2. Tener 2 cuero y 5 trigo.
3. Pulsar Criar caballo.

Resultado esperado:

- Se restan 2 cuero y 5 trigo.
- Se suma 1 caballo.

### Caso 9 — Crear pan

1. Construir Molino.
2. Tener al menos 10 trabajadores.
3. Tener 2 trigo.
4. Pulsar Amasar pan.

Resultado esperado:

- Se restan 2 trigo.
- Se suma 1 pan.

### Caso 10 — Victoria

1. Conseguir recursos para Taberna.
2. Construir Taberna.

Resultado esperado:

- Aparece pantalla de victoria.
- El juego marca partida ganada.

---

## 28. Detalles importantes para el agente

1. No implementar todo en una sola función enorme.
2. Centralizar el estado del juego.
3. Usar funciones reutilizables para comprobar y pagar costes.
4. Usar renderizado basado en estado.
5. Evitar duplicar lógica de recursos.
6. Añadir mensajes claros para el usuario.
7. Mantener los costes en objetos de datos, no repartidos por todo el código.
8. Separar lógica de juego y manipulación del DOM cuando sea posible.
9. Probar cada edificio antes de pasar al siguiente.
10. Mantener la app funcional aunque falten mejoras opcionales.

---

## 29. Posibles archivos de datos

### 29.1. `buildings.js`

```js
export const buildings = {
  warehouse: {
    name: 'Almacén',
    repeatable: false,
    cost: { coins: 2 },
    description: 'Desbloquea recursos, Recoger, Cabaña, Granja y Mercado.'
  },
  cabin: {
    name: 'Cabaña',
    repeatable: true,
    baseCost: { coins: 6, stone: 6 },
    increment: { coins: 5, stone: 5 },
    description: 'Añade 5 trabajadores. Su coste aumenta con cada construcción.'
  },
  farm: {
    name: 'Granja',
    repeatable: false,
    cost: { coins: 8, stone: 9, wood: 5 },
    description: 'Genera 1 trigo cada 25 segundos y desbloquea Establos.'
  },
  market: {
    name: 'Mercado',
    repeatable: false,
    cost: { stone: 8, wood: 9 },
    description: 'Desbloquea el panel de mercado.'
  },
  stables: {
    name: 'Establos',
    repeatable: false,
    cost: { coins: 8, wood: 10, wheat: 5 },
    description: 'Permite criar caballos y desbloquea Molino.'
  },
  mill: {
    name: 'Molino',
    repeatable: false,
    cost: { coins: 5, stone: 8, horses: 3 },
    description: 'Permite amasar pan y desbloquea Taberna.'
  },
  tavern: {
    name: 'Taberna',
    repeatable: false,
    cost: { coins: 10, wood: 7, stone: 9, horses: 3, bread: 10 },
    description: 'Construirla completa el juego.'
  }
};
```

### 29.2. `marketItems.js`

```js
export const marketItems = {
  leather: {
    name: 'Cuero',
    cost: { coins: 3 },
    gives: { leather: 1 },
    unlockedBy: 'market'
  },
  stone: {
    name: 'Piedra',
    cost: { coins: 1 },
    gives: { stone: 1 },
    unlockedBy: 'market'
  },
  wood: {
    name: 'Madera',
    cost: { coins: 1 },
    gives: { wood: 1 },
    unlockedBy: 'market'
  },
  bread: {
    name: 'Pan',
    cost: { coins: 15 },
    gives: { bread: 1 },
    unlockedBy: 'mill'
  }
};
```

---

## 30. Orden recomendado de implementación

1. Crear estructura del proyecto.
2. Crear HTML y CSS base.
3. Crear estado global.
4. Renderizar recursos.
5. Implementar Alquimia.
6. Implementar desbloqueo de edificios.
7. Implementar Almacén.
8. Implementar Recoger.
9. Implementar Cabaña.
10. Implementar Granja y trigo automático.
11. Implementar Mercado.
12. Implementar compras.
13. Implementar Establos.
14. Implementar criar caballos.
15. Implementar Molino.
16. Implementar crear pan.
17. Implementar Taberna y victoria.
18. Añadir guardado/carga.
19. Añadir temporizador.
20. Añadir sonidos y mejoras visuales.
21. Probar todo el flujo completo.
22. Escribir o completar Diario de Desarrollo.
23. Preparar entrega.

---

## 31. Entrega final recomendada

La entrega debe contener solo archivos necesarios de la solución.

Contenido recomendado:

```txt
/apellidos_nombre
│
├── index.html
├── README.md
├── /css
├── /src o /js
├── /assets
└── /docs
    └── DIARIO_DESARROLLO.pdf o .md
```

No incluir:

- Archivos de prueba innecesarios.
- Enunciado original.
- Carpetas temporales.
- Código roto.
- Archivos no usados.

---

## 32. Definición de terminado

El proyecto se considera terminado cuando:

- El juego carga sin errores.
- Se puede jugar desde cero hasta la victoria.
- Todos los edificios principales funcionan.
- Los recursos se suman y restan correctamente.
- Los cooldowns funcionan.
- El mercado funciona.
- Se puede construir la Taberna y ganar.
- La interfaz es usable en móvil vertical.
- El código está limpio y comentado.
- Existe diario de desarrollo.
- La carpeta final solo contiene archivos necesarios.

---

## 33. Notas sobre inconsistencias detectadas en el enunciado

Hay dos pequeñas inconsistencias o ambigüedades que conviene decidir antes de implementar:

### 33.1. Tiempo de producción de trigo

- En la explicación aparece: `1 trigo cada 25 segundos`.
- En la tabla aparece: `1 trigo cada 20 segundos`.

Recomendación: usar **25 segundos**, porque aparece en la explicación principal y en la tabla de recursos.

### 33.2. Coste de criar caballos

- En la tabla de edificios aparece: `2 cuero y 5 trigos`.
- En la tabla de recursos parece indicar `2 cuero y 10 trigos`.

Recomendación: usar **2 cuero y 5 trigos**, porque está asociado directamente al edificio Establos.

### 33.3. Pan en mercado

La frase `venta de una unidad de pan por 15 monedas` puede interpretarse como:

- El mercado vende pan al jugador por 15 monedas.
- El jugador vende pan al mercado por 15 monedas.

Recomendación: implementar como **comprar 1 pan por 15 monedas**, porque sigue el patrón de las demás compras del mercado.

---

## 34. Prompt sugerido para el agente

Puedes adjuntar este archivo y pedir al agente:

```txt
Lee el archivo PLAN_DESARROLLO_JUEGO_INCREMENTAL.md y desarrolla la aplicación siguiendo exactamente la especificación.
Empieza creando la estructura base del proyecto, después implementa el estado global, el renderizado, el botón Alquimia y continúa por el orden de implementación indicado.
No avances a mejoras opcionales hasta que el flujo principal permita jugar desde el inicio hasta construir la Taberna y ganar.
Mantén el código simple, modular, legible y comentado.
```

---

Fin del plan.
