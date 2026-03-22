import React, { useEffect } from 'react'

export default function StartScreen({ onStart }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        onStart()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onStart])

  return (
    <div
      onClick={onStart}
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
      <h1 style={{ fontSize: '3rem', margin: '0 0 1rem' }}>Stereo Madness</h1>
      <p style={{ fontSize: '1.25rem' }}>Press Space or Click to Start</p>
    </div>
  )
}
