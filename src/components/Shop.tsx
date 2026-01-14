import type { World, UpgradeType, UpgradeCost } from '../types'
import { UPGRADE_CONFIG } from '../types'
import { getUpgradeLevel, getNextUpgradeCost, canPurchaseUpgrade } from '../game/upgrades'

interface Props {
  world: World
  onPurchase: (type: UpgradeType) => void
}

function formatCost(cost: UpgradeCost): string {
  const parts: string[] = []
  if (cost.wheat) parts.push(`${cost.wheat} Wheat`)
  if (cost.wood) parts.push(`${cost.wood} Wood`)
  return parts.join(', ')
}

function getUpgradeEffect(type: UpgradeType, nextLevel: number): string {
  const config = UPGRADE_CONFIG[type]
  switch (type) {
    case 'speed':
      if (config.ticksPerLine) {
        return `${config.ticksPerLine[nextLevel]} tick/line`
      }
      return ''
    case 'farmSize':
      if (config.sizes) {
        const size = config.sizes[nextLevel]
        return `${size.width}x${size.height}`
      }
      return ''
    case 'while':
      return 'Unlocks while loops'
    case 'bush':
      return 'Unlocks bush planting'
    default:
      return ''
  }
}

export function Shop({ world, onPurchase }: Props) {
  const upgradeTypes: UpgradeType[] = ['speed', 'farmSize', 'bush', 'while']

  return (
    <div className="bg-gray-800 rounded p-3">
      <h3 className="text-white font-semibold mb-3">Shop</h3>
      <div className="space-y-2">
        {upgradeTypes.map((type) => {
          const config = UPGRADE_CONFIG[type]
          const currentLevel = getUpgradeLevel(world, type)
          const isMaxed = currentLevel >= config.maxLevel
          const cost = getNextUpgradeCost(world, type)
          const canBuy = canPurchaseUpgrade(world, type)
          const nextLevel = currentLevel + 1

          return (
            <div
              key={type}
              className={`p-2 rounded border ${
                isMaxed
                  ? 'bg-gray-700 border-gray-600'
                  : canBuy
                    ? 'bg-gray-700 border-green-600'
                    : 'bg-gray-700 border-gray-600'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-medium">{config.name}</span>
                    <span className="text-xs text-gray-400">
                      Lv.{currentLevel}/{config.maxLevel}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs mt-0.5">{config.description}</p>
                  {!isMaxed && (
                    <p className="text-blue-400 text-xs mt-1">Next: {getUpgradeEffect(type, nextLevel)}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1">
                  {isMaxed ? (
                    <span className="text-gray-500 text-sm">MAX</span>
                  ) : (
                    <>
                      <button
                        onClick={() => onPurchase(type)}
                        disabled={!canBuy}
                        className={`px-3 py-1 rounded text-sm font-medium ${
                          canBuy
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        Buy
                      </button>
                      {cost && <span className="text-gray-400 text-xs">{formatCost(cost)}</span>}
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
