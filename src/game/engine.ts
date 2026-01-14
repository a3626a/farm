import type { World, PlantType, FieldCell, ItemType, ASTNode } from '../types'
import { PLANT_CONFIG, UPGRADE_CONFIG } from '../types'
import { parse, evaluate, executeNode, type ExecutionContext } from './interpreter'

// 식물이 수확 가능한지 확인
function isPlantReady(plant: { type: PlantType; plantedTick: number }, currentTick: number): boolean {
  const config = PLANT_CONFIG[plant.type]
  const elapsed = currentTick - plant.plantedTick
  const ready = elapsed >= config.growthTicks
  console.log('[isPlantReady]', { type: plant.type, plantedTick: plant.plantedTick, currentTick, elapsed, growthTicks: config.growthTicks, ready })
  return ready
}

// 업그레이드 레벨 가져오기
function getUpgradeLevel(world: World, type: string): number {
  const upgrade = world.upgrades.find((u) => u.type === type)
  return upgrade?.level ?? 0
}

// 현재 라인당 틱 수 가져오기
function getTicksPerLine(world: World): number {
  const speedLevel = getUpgradeLevel(world, 'speed')
  const ticksPerLine = UPGRADE_CONFIG.speed.ticksPerLine?.[speedLevel] ?? 10
  console.log('[getTicksPerLine] speedLevel:', speedLevel, 'ticksPerLine:', ticksPerLine)
  return ticksPerLine
}

// 실행 컨텍스트 생성
function createExecutionContext(world: World): ExecutionContext {
  const bot = world.farm.bots[0]
  console.log('[createExecutionContext] bot:', bot, 'tick:', world.tick)

  const getCell = (): FieldCell | null => {
    if (!bot) return null
    const { x, y } = bot.position
    if (x < 0 || x >= world.farm.width || y < 0 || y >= world.farm.height) {
      return null
    }
    return world.farm.fields[y][x]
  }

  const addToInventory = (itemType: ItemType) => {
    console.log('[addToInventory] adding:', itemType, 'current inventory:', world.inventory)
    const existingIndex = world.inventory.findIndex((i) => i.type === itemType)
    if (existingIndex >= 0) {
      world.inventory = world.inventory.map((item, i) =>
        i === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
      )
    } else {
      world.inventory = [...world.inventory, { type: itemType, quantity: 1 }]
    }
    console.log('[addToInventory] after:', world.inventory)
  }

  return {
    harvest(): boolean {
      const cell = getCell()
      console.log('[harvest] cell:', cell, 'tick:', world.tick)
      if (cell?.plant) {
        const ready = isPlantReady(cell.plant, world.tick)
        console.log('[harvest] plant ready:', ready)
        if (ready) {
          const config = PLANT_CONFIG[cell.plant.type]
          addToInventory(config.harvestItem)
          cell.plant = null
          console.log('[harvest] SUCCESS - harvested:', config.harvestItem)
          return true
        } else {
          // 자라지 않은 상태에서 수확하면 죽음 (다시 처음부터)
          cell.plant.plantedTick = world.tick
          console.log('[harvest] plant died - reset to initial state')
          return false
        }
      }
      console.log('[harvest] FAILED - no plant or not ready')
      return false
    },

    plant(type?: string): boolean {
      const cell = getCell()
      console.log('[plant] cell:', cell, 'type:', type)
      if (cell) {
        const plantType: PlantType = type === 'bush' ? 'bush' : 'wheat'
        cell.plant = {
          type: plantType,
          plantedTick: world.tick,
        }
        console.log('[plant] SUCCESS')
        return true
      }
      console.log('[plant] FAILED')
      return false
    },

    canHarvest(): boolean {
      const cell = getCell()
      console.log('[canHarvest] cell:', cell, 'tick:', world.tick)
      if (!cell || !cell.plant) {
        console.log('[canHarvest] no cell or plant, returning false')
        return false
      }
      const ready = isPlantReady(cell.plant, world.tick)
      console.log('[canHarvest] ready:', ready)
      return ready
    },

    move(direction: string): boolean {
      if (!bot) return false
      const newPos = { ...bot.position }
      switch (direction) {
        case 'up':
          newPos.y -= 1
          break
        case 'down':
          newPos.y += 1
          break
        case 'left':
          newPos.x -= 1
          break
        case 'right':
          newPos.x += 1
          break
      }
      // 경계를 넘어가면 반대편으로 이동 (wraparound)
      if (newPos.x < 0) newPos.x = world.farm.width - 1
      if (newPos.x >= world.farm.width) newPos.x = 0
      if (newPos.y < 0) newPos.y = world.farm.height - 1
      if (newPos.y >= world.farm.height) newPos.y = 0

      bot.position = newPos
      console.log('[move] SUCCESS:', direction, newPos)
      return true
    },
  }
}

// AST 노드 수 계산
function countNodes(node: ASTNode): number {
  switch (node.type) {
    case 'program':
      return node.body.reduce((sum, n) => sum + countNodes(n), 0)
    case 'while':
      return 1 + node.body.reduce((sum, n) => sum + countNodes(n), 0)
    case 'if':
      return (
        1 + node.body.reduce((sum, n) => sum + countNodes(n), 0) + (node.elseBody?.reduce((sum, n) => sum + countNodes(n), 0) ?? 0)
      )
    case 'call':
      return 1
    default:
      return 0
  }
}

// 코드 실행 시작
export function startExecution(world: World, fileName: string): void {
  console.log('[startExecution] fileName:', fileName, 'tick:', world.tick)
  const file = world.files.find((f) => f.name === fileName)
  if (!file) {
    console.log('[startExecution] file not found')
    return
  }

  console.log('[startExecution] code:', file.content)

  const hasWhileUpgrade = getUpgradeLevel(world, 'while') > 0

  // while 키워드 체크
  if (file.content.includes('while') && !hasWhileUpgrade) {
    console.log('[startExecution] while upgrade required')
    world.execution = {
      fileName,
      totalStatements: 0,
      executedStatements: 0,
      ticksRemaining: 0,
      running: false,
      error: 'While Upgrade required to use while loops',
      ast: null,
      stack: [],
    }
    return
  }

  // bush 체크
  const hasBushUpgrade = getUpgradeLevel(world, 'bush') > 0
  if ((file.content.includes("plant('bush')") || file.content.includes('plant("bush")')) && !hasBushUpgrade) {
    console.log('[startExecution] bush upgrade required')
    world.execution = {
      fileName,
      totalStatements: 0,
      executedStatements: 0,
      ticksRemaining: 0,
      running: false,
      error: 'Bush Upgrade required to plant bushes',
      ast: null,
      stack: [],
    }
    return
  }

  const { ast, error } = parse(file.content)
  console.log('[startExecution] parsed AST:', JSON.stringify(ast, null, 2))
  console.log('[startExecution] parse error:', error)

  if (error) {
    world.execution = {
      fileName,
      totalStatements: 0,
      executedStatements: 0,
      ticksRemaining: 0,
      running: false,
      error,
      ast: null,
      stack: [],
    }
    return
  }

  if (ast.type !== 'program' || ast.body.length === 0) {
    console.log('[startExecution] empty program')
    return
  }

  const totalStatements = countNodes(ast)
  console.log('[startExecution] totalStatements:', totalStatements)

  world.execution = {
    fileName,
    totalStatements,
    executedStatements: 0,
    ticksRemaining: getTicksPerLine(world),
    running: true,
    error: null,
    ast,
    stack: [{ nodeIndex: 0, bodyIndex: 0, phase: 'check' }],
  }
  console.log('[startExecution] execution started, ticksPerLine:', getTicksPerLine(world))
}

// 코드 실행 중지
export function stopExecution(world: World): void {
  console.log('[stopExecution]')
  world.execution = null
}

// 한 스텝 실행
function executeStep(world: World, context: ExecutionContext): boolean {
  if (!world.execution || !world.execution.ast) {
    console.log('[executeStep] no execution')
    return false
  }

  const { ast, stack } = world.execution

  if (stack.length === 0) {
    console.log('[executeStep] stack empty, done')
    return false // 실행 완료
  }

  const frame = stack[stack.length - 1]
  const program = ast as { type: 'program'; body: ASTNode[] }

  console.log('[executeStep] frame:', frame, 'stack length:', stack.length)

  // 스택이 비어있으면 프로그램 본문에서 실행
  if (stack.length === 1 && frame.phase === 'check') {
    // 프로그램 레벨
    if (frame.nodeIndex >= program.body.length) {
      console.log('[executeStep] program done')
      stack.pop()
      return false
    }

    const node = program.body[frame.nodeIndex]
    console.log('[executeStep] executing node:', node)

    switch (node.type) {
      case 'call':
        console.log('[executeStep] calling:', node.name)
        executeNode(node, context)
        world.execution.executedStatements++
        frame.nodeIndex++
        return true

      case 'while':
        // while 조건 체크 (tick 소모 없이 즉시 평가 후 body 실행)
        if (evaluate(node.condition, context)) {
          stack.push({ nodeIndex: 0, bodyIndex: frame.nodeIndex, phase: 'body' })
          return executeStep(world, context) // 바로 body 실행
        } else {
          frame.nodeIndex++
          return executeStep(world, context) // 다음 문장으로
        }

      case 'if':
        // if 조건 체크 (tick 소모 없이 즉시 평가 후 body 실행)
        if (evaluate(node.condition, context)) {
          stack.push({ nodeIndex: 0, bodyIndex: frame.nodeIndex, phase: 'body' })
          return executeStep(world, context)
        } else if (node.elseBody && node.elseBody.length > 0) {
          stack.push({ nodeIndex: 0, bodyIndex: frame.nodeIndex, phase: 'body' })
          stack[stack.length - 1].nodeIndex = -1000
          return executeStep(world, context)
        } else {
          frame.nodeIndex++
          return executeStep(world, context)
        }

      default:
        frame.nodeIndex++
        return true
    }
  }

  // body 실행 중
  if (frame.phase === 'body') {
    const parentNode = program.body[frame.bodyIndex]

    // 현재 body의 노드 목록 가져오기
    let bodyNodes: ASTNode[] = []
    let isElseBody = false

    if (parentNode.type === 'while') {
      bodyNodes = parentNode.body
    } else if (parentNode.type === 'if') {
      isElseBody = frame.nodeIndex === -1000
      if (isElseBody) {
        frame.nodeIndex = 0
        bodyNodes = parentNode.elseBody ?? []
      } else {
        bodyNodes = parentNode.body
      }
    }

    // body 끝 체크
    if (frame.nodeIndex >= bodyNodes.length) {
      stack.pop()
      if (parentNode.type === 'while') {
        // while은 조건 다시 체크 (tick 소모 없이 즉시)
        return executeStep(world, context)
      } else {
        // if는 다음 문장으로
        stack[stack.length - 1].nodeIndex++
        return executeStep(world, context)
      }
    }

    const bodyNode = bodyNodes[frame.nodeIndex]

    // body 안의 노드 실행
    if (bodyNode.type === 'call') {
      executeNode(bodyNode, context)
      world.execution.executedStatements++
      frame.nodeIndex++
      return true
    }

    if (bodyNode.type === 'if') {
      // if 조건 체크 (tick 소모 없이 즉시 평가)
      if (evaluate(bodyNode.condition, context)) {
        const tempIndex = program.body.length
        program.body.push(bodyNode)
        stack.push({ nodeIndex: 0, bodyIndex: tempIndex, phase: 'body' })
        return executeStep(world, context)
      } else if (bodyNode.elseBody && bodyNode.elseBody.length > 0) {
        const tempIndex = program.body.length
        program.body.push(bodyNode)
        stack.push({ nodeIndex: -1000, bodyIndex: tempIndex, phase: 'body' })
        return executeStep(world, context)
      } else {
        frame.nodeIndex++
        return executeStep(world, context)
      }
    }

    if (bodyNode.type === 'while') {
      // while 조건 체크 (tick 소모 없이 즉시 평가)
      if (evaluate(bodyNode.condition, context)) {
        const tempIndex = program.body.length
        program.body.push(bodyNode)
        stack.push({ nodeIndex: 0, bodyIndex: tempIndex, phase: 'body' })
        return executeStep(world, context)
      } else {
        frame.nodeIndex++
        return executeStep(world, context)
      }
    }

    frame.nodeIndex++
    return true
  }

  return false
}

// 매 틱마다 호출되는 실행 진행 함수
function progressExecution(world: World): void {
  if (!world.execution || !world.execution.running) return

  world.execution.ticksRemaining -= 1

  if (world.execution.ticksRemaining <= 0) {
    console.log('[progressExecution] executing step, tick:', world.tick)
    // 실행 컨텍스트 생성
    const context = createExecutionContext(world)

    const hasMore = executeStep(world, context)
    console.log('[progressExecution] hasMore:', hasMore)

    if (hasMore && world.execution.stack.length > 0) {
      world.execution.ticksRemaining = getTicksPerLine(world)
    } else {
      console.log('[progressExecution] execution finished')
      world.execution.running = false
    }
  }
}

// 월드 상태 업데이트
export function updateWorld(world: World): World {
  // 코드 실행 진행 (먼저 실행해야 수확 후 빈 땅에 밀이 심어짐)
  progressExecution(world)

  // 빈 땅에 자동으로 Wheat 심기
  for (const row of world.farm.fields) {
    for (const cell of row) {
      if (!cell.plant) {
        cell.plant = {
          type: 'wheat',
          plantedTick: world.tick,
        }
      }
    }
  }

  world.tick += 1
  return world
}
