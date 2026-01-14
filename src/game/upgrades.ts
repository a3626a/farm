import type { World, UpgradeType, UpgradeCost, ItemType } from '../types'
import { UPGRADE_CONFIG } from '../types'
import { createFarm } from './world'

// 현재 업그레이드 레벨 가져오기
export function getUpgradeLevel(world: World, type: UpgradeType): number {
  const upgrade = world.upgrades.find((u) => u.type === type)
  return upgrade?.level ?? 0
}

// 업그레이드 가능 여부 확인
export function canPurchaseUpgrade(world: World, type: UpgradeType): boolean {
  const currentLevel = getUpgradeLevel(world, type)
  const config = UPGRADE_CONFIG[type]

  if (currentLevel >= config.maxLevel) return false

  const cost = config.costs[currentLevel]
  if (!cost) return false

  return hasEnoughResources(world, cost)
}

// 자원 보유 확인
function hasEnoughResources(world: World, cost: UpgradeCost): boolean {
  for (const [itemType, required] of Object.entries(cost)) {
    if (!required) continue
    const item = world.inventory.find((i) => i.type === itemType as ItemType)
    if (!item || item.quantity < required) return false
  }
  return true
}

// 자원 차감 (불변성 유지)
function deductResources(world: World, cost: UpgradeCost): void {
  world.inventory = world.inventory
    .map((item) => {
      const required = cost[item.type as keyof UpgradeCost]
      if (required) {
        return { ...item, quantity: item.quantity - required }
      }
      return item
    })
    .filter((i) => i.quantity > 0)
}

// 업그레이드 구매
export function purchaseUpgrade(world: World, type: UpgradeType): World {
  console.log('[purchaseUpgrade] type:', type, 'before upgrades:', JSON.stringify(world.upgrades))
  if (!canPurchaseUpgrade(world, type)) return world

  const currentLevel = getUpgradeLevel(world, type)
  const config = UPGRADE_CONFIG[type]
  const cost = config.costs[currentLevel]

  // 자원 차감
  deductResources(world, cost)

  // 업그레이드 레벨 증가 (불변성 유지)
  const hasExisting = world.upgrades.some((u) => u.type === type)
  if (hasExisting) {
    world.upgrades = world.upgrades.map((u) =>
      u.type === type ? { ...u, level: u.level + 1 } : u
    )
  } else {
    world.upgrades = [...world.upgrades, { type, level: 1 }]
  }
  console.log('[purchaseUpgrade] after upgrades:', JSON.stringify(world.upgrades))

  // Farm Size 업그레이드 시 농장 크기 변경
  if (type === 'farmSize' && config.sizes) {
    const newLevel = getUpgradeLevel(world, 'farmSize')
    const newSize = config.sizes[newLevel]
    if (newSize) {
      const oldFarm = world.farm
      const newFarm = createFarm(newSize.width, newSize.height)

      // 기존 식물 유지
      for (let y = 0; y < Math.min(oldFarm.height, newFarm.height); y++) {
        for (let x = 0; x < Math.min(oldFarm.width, newFarm.width); x++) {
          newFarm.fields[y][x].plant = oldFarm.fields[y][x].plant
        }
      }

      // 기존 봇 위치 복사 (범위 체크 포함)
      if (oldFarm.bots.length > 0 && newFarm.bots.length > 0) {
        const oldBot = oldFarm.bots[0]
        newFarm.bots[0].position = {
          x: Math.min(oldBot.position.x, newFarm.width - 1),
          y: Math.min(oldBot.position.y, newFarm.height - 1),
        }
      }

      world.farm = newFarm
    }
  }

  return world
}

// 다음 업그레이드 비용 가져오기
export function getNextUpgradeCost(world: World, type: UpgradeType): UpgradeCost | null {
  const currentLevel = getUpgradeLevel(world, type)
  const config = UPGRADE_CONFIG[type]

  if (currentLevel >= config.maxLevel) return null
  return config.costs[currentLevel] ?? null
}

// 업그레이드가 잠금 해제되었는지 확인 (이미 구매했는지)
export function hasUpgrade(world: World, type: UpgradeType): boolean {
  return getUpgradeLevel(world, type) >= 1
}
