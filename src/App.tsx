import { FarmGrid, CodeEditor, Inventory, GameStatus, Shop, CheatPanel } from './components'
import { useGame } from './hooks/useGame'

function App() {
  const { world, runCode, stopCode, reset, updateCode, purchaseUpgrade, cheatAddResources, cheatGrowAll, cheatUnlockAll } = useGame()
  const mainFile = world.files.find((f) => f.name === 'main.js')

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white p-4">
      <header className="shrink-0 mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-400">JS Farmer</h1>
          <p className="text-gray-400 text-sm">Write JavaScript to automate your farm</p>
        </div>
        <button onClick={reset} className="px-4 py-2 rounded font-semibold bg-gray-600 hover:bg-gray-700">
          Reset
        </button>
      </header>

      <div className="flex-1 min-h-0 flex gap-4">
        <div className="flex flex-col gap-4 w-80 overflow-auto">
          <GameStatus world={world} />
          <Inventory items={world.inventory} />
          <Shop world={world} onPurchase={purchaseUpgrade} />
          <CheatPanel
            onAddResources={cheatAddResources}
            onGrowAll={cheatGrowAll}
            onUnlockAll={cheatUnlockAll}
          />
        </div>

        <div className="flex-1 min-w-0 flex gap-4">
          <div className="flex-1 border border-gray-700 rounded overflow-auto">
            <FarmGrid farm={world.farm} currentTick={world.tick} />
          </div>
          <div className="flex-1 border border-gray-700 rounded overflow-hidden">
            <CodeEditor
              code={mainFile?.content ?? ''}
              onChange={updateCode}
              onRun={runCode}
              onStop={stopCode}
              execution={world.execution}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
