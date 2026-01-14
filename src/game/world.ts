import type { World, Farm, FieldCell, Bot } from '../types'
import { UPGRADE_CONFIG } from '../types'

export function createFieldCell(x: number, y: number): FieldCell {
  return {
    position: { x, y },
    plant: null,
  }
}

export function createFarm(width: number, height: number): Farm {
  const fields: FieldCell[][] = []
  for (let y = 0; y < height; y++) {
    const row: FieldCell[] = []
    for (let x = 0; x < width; x++) {
      row.push(createFieldCell(x, y))
    }
    fields.push(row)
  }

  const defaultBot: Bot = {
    id: 'bot-1',
    position: { x: 0, y: 0 },
  }

  return {
    width,
    height,
    fields,
    bots: [defaultBot],
  }
}

export function createWorld(): World {
  const initialFarmSize = UPGRADE_CONFIG.farmSize.sizes?.[0] ?? { width: 1, height: 1 }

  return {
    farm: createFarm(initialFarmSize.width, initialFarmSize.height),
    inventory: [],
    upgrades: [
      { type: 'speed', level: 0 },
      { type: 'farmSize', level: 0 },
    ],
    files: [
      {
        name: 'main.js',
        content: `// 사용 가능한 함수:
// harvest() - 현재 위치의 작물 수확
// plant(type) - 작물 심기 ('wheat' 또는 'bush')
// canHarvest() - 수확 가능 여부 확인
// move(direction) - 이동 ('up', 'down', 'left', 'right')

harvest()
`,
      },
    ],
    tick: 0,
    ticksPerSecond: 20,
    execution: null,
  }
}
