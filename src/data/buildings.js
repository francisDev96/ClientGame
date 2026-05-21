export const BUILDINGS = {
  warehouse: {
    id: 'warehouse',
    name: 'Almacén',
    repeatable: false,
    cost: { coins: 2 },
    description: 'Desbloquea recursos, Recoger, Cabaña, Granja y Mercado.'
  },
  cabin: {
    id: 'cabin',
    name: 'Cabaña',
    repeatable: true,
    baseCost: { coins: 6, stone: 6 },
    increment: { coins: 5, stone: 5 },
    description: 'Añade 5 trabajadores. Su coste aumenta con cada construcción.'
  },
  farm: {
    id: 'farm',
    name: 'Granja',
    repeatable: false,
    cost: { coins: 8, stone: 9, wood: 5 },
    description: 'Genera 1 trigo cada 25 segundos y desbloquea Establos.'
  },
  market: {
    id: 'market',
    name: 'Mercado',
    repeatable: false,
    cost: { stone: 8, wood: 9 },
    description: 'Desbloquea el panel de mercado.'
  },
  stables: {
    id: 'stables',
    name: 'Establos',
    repeatable: false,
    cost: { coins: 8, wood: 10, wheat: 5 },
    description: 'Permite criar caballos y desbloquea Molino.'
  },
  mill: {
    id: 'mill',
    name: 'Molino',
    repeatable: false,
    cost: { coins: 5, stone: 8, horses: 3 },
    description: 'Permite amasar pan y desbloquea Taberna.'
  },
  tavern: {
    id: 'tavern',
    name: 'Taberna',
    repeatable: false,
    cost: { coins: 10, wood: 7, stone: 9, horses: 3, bread: 10 },
    description: 'Construirla completa el juego.'
  }
}
