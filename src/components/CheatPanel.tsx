interface Props {
  onAddResources: () => void
  onGrowAll: () => void
  onUnlockAll: () => void
}

export function CheatPanel({ onAddResources, onGrowAll, onUnlockAll }: Props) {
  return (
    <div className="bg-gray-800 rounded p-3">
      <h3 className="text-sm font-bold text-red-400 mb-2">Cheats (Dev)</h3>
      <div className="flex flex-col gap-2">
        <button
          onClick={onAddResources}
          className="px-3 py-1.5 rounded text-xs font-semibold bg-red-900 hover:bg-red-800 text-white"
        >
          +100 Resources
        </button>
        <button
          onClick={onGrowAll}
          className="px-3 py-1.5 rounded text-xs font-semibold bg-red-900 hover:bg-red-800 text-white"
        >
          Grow All Plants
        </button>
        <button
          onClick={onUnlockAll}
          className="px-3 py-1.5 rounded text-xs font-semibold bg-red-900 hover:bg-red-800 text-white"
        >
          Unlock All
        </button>
      </div>
    </div>
  )
}
