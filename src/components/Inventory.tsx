import type { InventoryItem, ItemType } from '../types'

interface Props {
  items: InventoryItem[]
}

function getItemEmoji(type: ItemType): string {
  switch (type) {
    case 'wheat':
      return '🌾'
    case 'wood':
      return '🪵'
    default:
      return '📦'
  }
}

function getItemName(type: ItemType): string {
  switch (type) {
    case 'wheat':
      return 'Wheat'
    case 'wood':
      return 'Wood'
    default:
      return type
  }
}

export function Inventory({ items }: Props) {
  return (
    <div className="bg-gray-800 rounded p-3">
      <h3 className="text-white font-semibold mb-2">Inventory</h3>
      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">Empty</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <div key={item.type} className="flex items-center gap-2 bg-gray-700 rounded px-2 py-1">
              <span>{getItemEmoji(item.type)}</span>
              <span className="text-gray-300 text-sm">{getItemName(item.type)}</span>
              <span className="text-white font-mono">{item.quantity}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
