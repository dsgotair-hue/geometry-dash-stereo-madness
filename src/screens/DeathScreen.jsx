import React, { useEffect } from 'react'

export default function DeathScreen({ progress, attempt, onRestart, deathTime }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        if (Date.now() - deathTime >= 500) {
          onRestart()
        }
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onRestart, deathTime])

  const handleClick = () => {
    if (Date.now() - deathTime >= 500) {
      onRestart()
    }
  }

  return (
    <div
      onClick={handleClick}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.7)',
        color: '#fff',
        userSelect: 'none',
        cursor: 'pointer',
      }}
    >
      <h2 style={{ fontSize: '2rem', margin: '0 0 0.75rem' }}>You Died</h2>
      <p style={{ fontSize: '1.25rem', margin: '0 0 0.5rem' }}>Progress: {progress}%</p>
      <p style={{ fontSize: '1.25rem', margin: '0 0 1rem' }}>Attempt: {attempt}</p>
      <p style={{ fontSize: '1rem' }}>Press Space or Click to Restart</p>
    </div>
  )
}
