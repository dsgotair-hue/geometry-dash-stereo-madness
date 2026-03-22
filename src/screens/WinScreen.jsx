import React, { useEffect } from 'react'

export default function WinScreen({ attempts, onReplay }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        onReplay()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onReplay])

  return (
    <div
      onClick={onReplay}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.6)',
        color: '#fff',
        userSelect: 'none',
        cursor: 'pointer',
      }}
    >
      <h1 style={{ fontSize: '2.5rem', margin: '0 0 0.75rem' }}>Level Complete!</h1>
      <p style={{ fontSize: '1.25rem', margin: '0 0 1rem' }}>Attempts: {attempts}</p>
      <p style={{ fontSize: '1rem' }}>Press Space or Click to Play Again</p>
    </div>
  )
}
