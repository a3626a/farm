import { useState } from 'react'
import type { Farm, FieldCell, Bot, PlantType } from '../types'
import { PLANT_CONFIG } from '../types'

interface Props {
  farm: Farm
  currentTick: number
}

const TILE_WIDTH = 64
const TILE_HEIGHT = 32

function toIso(x: number, y: number) {
  return {
    isoX: (x - y) * (TILE_WIDTH / 2),
    isoY: (x + y) * (TILE_HEIGHT / 2),
  }
}

function getGrowthProgress(cell: FieldCell, currentTick: number): number {
  if (!cell.plant) return 0
  const config = PLANT_CONFIG[cell.plant.type]
  const elapsed = currentTick - cell.plant.plantedTick
  return Math.min(100, (elapsed / config.growthTicks) * 100)
}

function getPlantEmoji(type: PlantType, progress: number): string {
  const isReady = progress >= 100
  const isMid = progress >= 50

  switch (type) {
    case 'wheat':
      return isReady ? '🌾' : isMid ? '🌿' : '🌱'
    case 'bush':
      return isReady ? '🌳' : isMid ? '🪴' : '🌱'
    default:
      return isReady ? '🌿' : '🌱'
  }
}

function getTileColors(cell: FieldCell, progress: number): { top: string; left: string; right: string } {
  if (!cell.plant) {
    return {
      top: '#92400e',
      left: '#78350f',
      right: '#451a03',
    }
  }

  if (progress >= 100) {
    switch (cell.plant.type) {
      case 'wheat':
        return {
          top: '#ca8a04',
          left: '#a16207',
          right: '#854d0e',
        }
      case 'bush':
        return {
          top: '#1d4ed8',
          left: '#1e40af',
          right: '#1e3a8a',
        }
      default:
        return {
          top: '#22c55e',
          left: '#16a34a',
          right: '#15803d',
        }
    }
  }

  return {
    top: '#15803d',
    left: '#166534',
    right: '#14532d',
  }
}

function IsometricTile({
  x,
  y,
  cell,
  currentTick,
}: {
  x: number
  y: number
  cell: FieldCell
  currentTick: number
}) {
  const { isoX, isoY } = toIso(x, y)
  const progress = getGrowthProgress(cell, currentTick)
  const isReady = progress >= 100
  const colors = getTileColors(cell, progress)

  return (
    <div
      className="absolute"
      style={{
        left: isoX,
        top: isoY,
        width: TILE_WIDTH,
        height: TILE_HEIGHT + 12,
        zIndex: x + y,
      }}
      title={`(${x}, ${y}) ${cell.plant ? `${cell.plant.type} ${Math.round(progress)}%` : 'empty'}`}
    >
      {/* Top face (diamond) */}
      <svg
        width={TILE_WIDTH}
        height={TILE_HEIGHT}
        viewBox={`0 0 ${TILE_WIDTH} ${TILE_HEIGHT}`}
        className="absolute top-0 left-0"
      >
        <polygon
          points={`${TILE_WIDTH / 2},0 ${TILE_WIDTH},${TILE_HEIGHT / 2} ${TILE_WIDTH / 2},${TILE_HEIGHT} 0,${TILE_HEIGHT / 2}`}
          fill={colors.top}
          stroke="#00000033"
          strokeWidth="1"
        />
      </svg>

      {/* Left face */}
      <svg
        width={TILE_WIDTH / 2}
        height={TILE_HEIGHT / 2 + 12}
        viewBox={`0 0 ${TILE_WIDTH / 2} ${TILE_HEIGHT / 2 + 12}`}
        className="absolute"
        style={{ left: 0, top: TILE_HEIGHT / 2 }}
      >
        <polygon
          points={`0,0 ${TILE_WIDTH / 2},${TILE_HEIGHT / 2} ${TILE_WIDTH / 2},${TILE_HEIGHT / 2 + 12} 0,12`}
          fill={colors.left}
        />
      </svg>

      {/* Right face */}
      <svg
        width={TILE_WIDTH / 2}
        height={TILE_HEIGHT / 2 + 12}
        viewBox={`0 0 ${TILE_WIDTH / 2} ${TILE_HEIGHT / 2 + 12}`}
        className="absolute"
        style={{ left: TILE_WIDTH / 2, top: TILE_HEIGHT / 2 }}
      >
        <polygon
          points={`0,${TILE_HEIGHT / 2} ${TILE_WIDTH / 2},0 ${TILE_WIDTH / 2},12 0,${TILE_HEIGHT / 2 + 12}`}
          fill={colors.right}
        />
      </svg>

      {/* Plant */}
      {cell.plant && (
        <div
          className="absolute flex flex-col items-center justify-center pointer-events-none"
          style={{
            left: TILE_WIDTH / 2 - 16,
            top: -8,
            width: 32,
            height: 32,
            fontSize: '1.5rem',
          }}
        >
          <span
            className={isReady ? 'animate-sway' : ''}
            style={{
              display: 'inline-block',
              filter: 'drop-shadow(0 2px 1px rgba(0,0,0,0.3))',
              transform: isReady ? undefined : `scale(${0.5 + (progress / 100) * 0.7})`,
              transformOrigin: 'bottom center',
              transition: 'transform 0.3s ease-out',
            }}
          >
            {getPlantEmoji(cell.plant.type, progress)}
          </span>
          {!isReady && (
            <span className="text-xs text-white font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>
              {Math.round(progress)}%
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function DroneMarker({ bot, farmWidth }: { bot: Bot; farmWidth: number }) {
  const { isoX, isoY } = toIso(bot.position.x, bot.position.y)

  return (
    <>
      {/* Shadow */}
      <div
        className="absolute rounded-full bg-black/40 blur-sm pointer-events-none"
        style={{
          left: isoX + TILE_WIDTH / 2 - 12,
          top: isoY + TILE_HEIGHT / 2 + 4,
          width: 24,
          height: 12,
          zIndex: bot.position.x + bot.position.y + farmWidth * 2,
        }}
      />
      {/* Drone */}
      <div
        className="absolute flex items-center justify-center text-2xl pointer-events-none transition-all duration-150"
        style={{
          left: isoX + TILE_WIDTH / 2 - 12,
          top: isoY - 20,
          width: 32,
          height: 32,
          zIndex: bot.position.x + bot.position.y + farmWidth * 2 + 1,
          filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.4))',
          animation: 'hover 1s ease-in-out infinite',
        }}
      >
        🚁
      </div>
    </>
  )
}

export function FarmGrid({ farm, currentTick }: Props) {
  const [zoom, setZoom] = useState(1)
  const gridWidth = (farm.width + farm.height) * (TILE_WIDTH / 2)
  const gridHeight = (farm.width + farm.height) * (TILE_HEIGHT / 2) + 12

  const zoomIn = () => setZoom((z) => Math.min(z + 0.25, 5))
  const zoomOut = () => setZoom((z) => Math.max(z - 0.25, 0.5))

  return (
    <div className="relative flex items-center justify-center w-full h-full overflow-hidden">
      <style>{`
        @keyframes hover {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes sway {
          0%, 100% { transform: scale(1.2) rotate(-5deg); }
          50% { transform: scale(1.2) rotate(5deg); }
        }
        .animate-sway {
          animation: sway 1.5s ease-in-out infinite;
          transform-origin: bottom center;
        }
      `}</style>

      {/* Zoom controls */}
      <div className="absolute top-2 right-2 z-50 flex gap-1">
        <button
          onClick={zoomOut}
          className="w-8 h-8 rounded bg-gray-700 hover:bg-gray-600 text-white font-bold text-lg"
        >
          −
        </button>
        <span className="w-12 h-8 flex items-center justify-center bg-gray-800 rounded text-white text-sm">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={zoomIn}
          className="w-8 h-8 rounded bg-gray-700 hover:bg-gray-600 text-white font-bold text-lg"
        >
          +
        </button>
      </div>

      <div
        className="relative transition-transform duration-150"
        style={{
          width: gridWidth,
          height: gridHeight,
          transform: `scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <div
          className="absolute"
          style={{
            left: (farm.height - 1) * (TILE_WIDTH / 2),
            top: 0,
          }}
        >
          {farm.fields.map((row, y) =>
            row.map((cell, x) => (
              <IsometricTile key={`${x}-${y}`} x={x} y={y} cell={cell} currentTick={currentTick} />
            ))
          )}
          {farm.bots.map((bot) => (
            <DroneMarker key={bot.id} bot={bot} farmWidth={farm.width} />
          ))}
        </div>
      </div>
    </div>
  )
}
