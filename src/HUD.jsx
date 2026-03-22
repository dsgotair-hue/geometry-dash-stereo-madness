/**
 * HUD — heads-up display overlay shown during active gameplay.
 * Positioned in the top-left corner so it never obstructs the central gameplay area.
 */
export default function HUD({ progress, attempt }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        padding: '8px 12px',
        color: '#ffffff',
        fontFamily: 'monospace',
        fontSize: '14px',
        fontWeight: 'bold',
        textShadow: '1px 1px 2px #000',
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      <div>Progress: {progress}%</div>
      <div>Attempt: {attempt}</div>
    </div>
  )
}
