import type { World } from '../types'

interface Props {
  world: World
}

export function GameStatus({ world }: Props) {
  const bot = world.farm.bots[0]

  return (
    <div className="bg-gray-800 rounded p-3">
      <h3 className="text-white font-semibold mb-2">Status</h3>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between text-gray-300">
          <span>Tick:</span>
          <span className="font-mono text-white">{world.tick}</span>
        </div>
        <div className="flex justify-between text-gray-300">
          <span>TPS:</span>
          <span className="font-mono text-white">{world.ticksPerSecond}</span>
        </div>
        <div className="flex justify-between text-gray-300">
          <span>Farm Size:</span>
          <span className="font-mono text-white">
            {world.farm.width} x {world.farm.height}
          </span>
        </div>
        {bot && (
          <div className="flex justify-between text-gray-300">
            <span>Bot:</span>
            <span className="font-mono text-white">
              ({bot.position.x}, {bot.position.y})
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
