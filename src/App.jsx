import { useState, useRef } from 'react'
import GameCanvas from './GameCanvas.jsx'
import HUD from './HUD.jsx'
import StartScreen from './screens/StartScreen.jsx'
import DeathScreen from './screens/DeathScreen.jsx'
import WinScreen from './screens/WinScreen.jsx'
import * as AudioManager from './AudioManager.js'

export default function App() {
  const [gameState, setGameState] = useState('start')
  const [attemptCounter, setAttemptCounter] = useState(1)
  const [lastProgress, setLastProgress] = useState(0)
  const [progress, setProgress] = useState(0)
  const [deathTime, setDeathTime] = useState(0)

  const gameCanvasRef = useRef(null)

  function handleStart() {
    gameCanvasRef.current.startGame()
    AudioManager.play()
    setGameState('playing')
  }

  function handleDeath(p) {
    setLastProgress(p)
    setDeathTime(Date.now())
    setAttemptCounter((n) => n + 1)
    setGameState('dead')
  }

  function handleRestart() {
    gameCanvasRef.current.resetGame()
    AudioManager.restart()
    setGameState('playing')
  }

  function handleWin() {
    setGameState('win')
  }

  function handleReplay() {
    setAttemptCounter(1)
    setGameState('start')
  }

  function handleProgressUpdate(p) {
    setProgress(p)
  }

  return (
    <div style={{ position: 'relative', width: '800px', height: '480px', margin: '0 auto' }}>
      <GameCanvas
        ref={gameCanvasRef}
        onDeath={handleDeath}
        onWin={handleWin}
        onProgressUpdate={handleProgressUpdate}
      />

      {gameState === 'playing' && (
        <HUD progress={progress} attempt={attemptCounter} />
      )}

      {gameState === 'start' && (
        <StartScreen onStart={handleStart} />
      )}

      {gameState === 'dead' && (
        <DeathScreen
          progress={lastProgress}
          attempt={attemptCounter}
          onRestart={handleRestart}
          deathTime={deathTime}
        />
      )}

      {gameState === 'win' && (
        <WinScreen attempts={attemptCounter} onReplay={handleReplay} />
      )}

      {!AudioManager.isSupported() && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'rgba(200, 100, 0, 0.85)',
            color: '#fff',
            textAlign: 'center',
            padding: '6px',
            fontSize: '13px',
          }}
        >
          Web Audio API is not supported in your browser. Using audio fallback.
        </div>
      )}
    </div>
  )
}
