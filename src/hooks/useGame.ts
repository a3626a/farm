import { useState, useEffect, useCallback, useRef } from 'react'
import type { World, UpgradeType } from '../types'
import { createWorld } from '../game/world'
import { updateWorld, startExecution, stopExecution } from '../game/engine'
import { purchaseUpgrade as doPurchaseUpgrade } from '../game/upgrades'

export function useGame() {
  const [world, setWorld] = useState<World>(() => createWorld())
  const intervalRef = useRef<number | null>(null)

  // 코드 실행 시작
  const runCode = useCallback(() => {
    setWorld((w) => {
      const newWorld = { ...w }
      startExecution(newWorld, 'main.js')
      return newWorld
    })
  }, [])

  // 코드 실행 중지
  const stopCode = useCallback(() => {
    setWorld((w) => {
      const newWorld = { ...w }
      stopExecution(newWorld)
      return newWorld
    })
  }, [])

  const reset = useCallback(() => {
    setWorld(createWorld())
  }, [])

  const updateCode = useCallback((code: string) => {
    setWorld((w) => ({
      ...w,
      files: w.files.map((f) => (f.name === 'main.js' ? { ...f, content: code } : f)),
    }))
  }, [])

  const purchaseUpgrade = useCallback((type: UpgradeType) => {
    setWorld((w) => doPurchaseUpgrade({ ...w }, type))
  }, [])

  // Cheat functions
  const cheatAddResources = useCallback(() => {
    setWorld((w) => {
      const newInventory = [...w.inventory]
      const wheatIdx = newInventory.findIndex((i) => i.type === 'wheat')
      const woodIdx = newInventory.findIndex((i) => i.type === 'wood')
      if (wheatIdx >= 0) newInventory[wheatIdx] = { ...newInventory[wheatIdx], quantity: newInventory[wheatIdx].quantity + 100 }
      else newInventory.push({ type: 'wheat', quantity: 100 })
      if (woodIdx >= 0) newInventory[woodIdx] = { ...newInventory[woodIdx], quantity: newInventory[woodIdx].quantity + 100 }
      else newInventory.push({ type: 'wood', quantity: 100 })
      return { ...w, inventory: newInventory }
    })
  }, [])

  const cheatGrowAll = useCallback(() => {
    setWorld((w) => ({
      ...w,
      farm: {
        ...w.farm,
        fields: w.farm.fields.map((row) =>
          row.map((cell) =>
            cell.plant ? { ...cell, plant: { ...cell.plant, plantedTick: w.tick - 100 } } : cell
          )
        ),
      },
    }))
  }, [])

  const cheatUnlockAll = useCallback(() => {
    setWorld((w) => ({
      ...w,
      upgrades: [
        { type: 'speed', level: 5 },
        { type: 'while', level: 1 },
        { type: 'bush', level: 1 },
        { type: 'farmSize', level: 3 },
      ],
      farm: {
        ...w.farm,
        width: 5,
        height: 5,
        fields: Array.from({ length: 5 }, (_, y) =>
          Array.from({ length: 5 }, (_, x) => ({
            position: { x, y },
            plant: w.farm.fields[y]?.[x]?.plant ?? null,
          }))
        ),
      },
    }))
  }, [])

  // World는 항상 틱
  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      setWorld((w) => updateWorld({ ...w }))
    }, 1000 / world.ticksPerSecond)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [world.ticksPerSecond])

  return {
    world,
    runCode,
    stopCode,
    reset,
    updateCode,
    purchaseUpgrade,
    cheatAddResources,
    cheatGrowAll,
    cheatUnlockAll,
  }
}
