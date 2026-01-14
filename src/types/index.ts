// 셀 위치
export interface Position {
  x: number
  y: number
}

// 식물 종류
export type PlantType = 'wheat' | 'bush'

// 아이템 종류
export type ItemType = 'wheat' | 'wood'

// 식물 설정
export const PLANT_CONFIG: Record<PlantType, { growthTicks: number; harvestItem: ItemType }> = {
  wheat: { growthTicks: 9, harvestItem: 'wheat' },
  bush: { growthTicks: 45, harvestItem: 'wood' },
}

// 식물 상태
export interface Plant {
  type: PlantType
  plantedTick: number
}

// 봇
export interface Bot {
  id: string
  position: Position
}

// 필드 셀
export interface FieldCell {
  position: Position
  plant: Plant | null
}

// 인벤토리 아이템
export interface InventoryItem {
  type: ItemType
  quantity: number
}

// 농장
export interface Farm {
  width: number
  height: number
  fields: FieldCell[][]
  bots: Bot[]
}

// 업그레이드 종류
export type UpgradeType = 'speed' | 'while' | 'bush' | 'farmSize'

// 업그레이드
export interface Upgrade {
  type: UpgradeType
  level: number
}

// 코드 파일
export interface CodeFile {
  name: string
  content: string
}

// 실행 스택 프레임
export interface StackFrame {
  nodeIndex: number
  bodyIndex: number
  phase: 'check' | 'body'
}

// AST 노드 타입 (interpreter에서 사용)
export type ASTNode =
  | { type: 'program'; body: ASTNode[] }
  | { type: 'while'; condition: ASTNode; body: ASTNode[] }
  | { type: 'if'; condition: ASTNode; body: ASTNode[]; elseBody?: ASTNode[] }
  | { type: 'call'; name: string; args: string[] }
  | { type: 'not'; expr: ASTNode }
  | { type: 'identifier'; name: string }

// 코드 실행 상태
export interface CodeExecution {
  fileName: string
  totalStatements: number
  executedStatements: number
  ticksRemaining: number
  running: boolean
  error: string | null
  // 내부 실행 상태 (AST와 스택)
  ast: ASTNode | null
  stack: StackFrame[]
}

// 월드 상태
export interface World {
  farm: Farm
  inventory: InventoryItem[]
  upgrades: Upgrade[]
  files: CodeFile[]
  tick: number
  ticksPerSecond: number
  execution: CodeExecution | null
}

// 업그레이드 가격 (레벨별 비용)
export interface UpgradeCost {
  wheat?: number
  wood?: number
}

// 업그레이드 설정
export const UPGRADE_CONFIG: Record<
  UpgradeType,
  {
    name: string
    description: string
    maxLevel: number
    costs: UpgradeCost[]
    ticksPerLine?: number[]
    sizes?: { width: number; height: number }[]
  }
> = {
  speed: {
    name: 'Speed',
    description: 'Increases code execution speed',
    maxLevel: 5,
    ticksPerLine: [10, 8, 6, 5, 4, 3],
    costs: [
      { wheat: 15 },
      { wheat: 35, wood: 5 },
      { wheat: 60, wood: 15 },
      { wheat: 100, wood: 30 },
      { wheat: 150, wood: 50 },
    ],
  },
  while: {
    name: 'While Loop',
    description: 'Enables while loop in code',
    maxLevel: 1,
    costs: [{ wheat: 10 }],
  },
  bush: {
    name: 'Bush Planting',
    description: 'Enables planting bushes',
    maxLevel: 1,
    costs: [{ wheat: 40 }],
  },
  farmSize: {
    name: 'Farm Size',
    description: 'Expands your farm',
    maxLevel: 3,
    sizes: [
      { width: 1, height: 1 },
      { width: 3, height: 1 },
      { width: 3, height: 3 },
      { width: 5, height: 5 },
    ],
    costs: [
      { wheat: 25 },
      { wheat: 50, wood: 10 },
      { wheat: 100, wood: 30 },
    ],
  },
}
