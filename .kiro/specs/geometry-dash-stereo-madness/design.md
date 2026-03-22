# Design Document: Geometry Dash Stereo Madness Clone

## Overview

A browser-based Geometry Dash Stereo Madness clone built in React JS (JavaScript). The game renders to an HTML5 Canvas element, runs a `requestAnimationFrame`-based game loop, plays the Stereo Madness audio track via the Web Audio API, and presents start/death/win screens around a single auto-scrolling level. The player controls only the jump timing of a cube character that runs at constant speed from left to right.

The architecture separates concerns into: game state management (React state/refs), rendering (Canvas 2D API), physics (pure functions called each frame), audio (Web Audio API wrapper), and level data (static JSON-like array). React is used primarily as the application shell and for screen transitions — the hot path (game loop, physics, rendering) runs entirely outside React's render cycle using refs and imperative Canvas calls.

---

## Architecture

```mermaid
graph TD
    A[React App Shell] --> B[GameCanvas Component]
    B --> C[Game Loop - requestAnimationFrame]
    C --> D[Physics Engine]
    C --> E[Renderer]
    C --> F[HUD Overlay]
    D --> G[Collision Detection]
    D --> H[Jump / Gravity]
    E --> I[Canvas 2D Context]
    A --> J[Audio Manager]
    J --> K[Web Audio API]
    J --> L[HTML Audio fallback]
    A --> M[Screen Manager]
    M --> N[Start Screen]
    M --> O[Death Screen]
    M --> P[Win Screen]
    B --> Q[Input Handler]
    Q --> R[Keyboard Events]
    Q --> S[Mouse / Touch Events]
    Q --> D
```

The game has four top-level states: `start`, `playing`, `dead`, `win`. Transitions:

```mermaid
stateDiagram-v2
    [*] --> start
    start --> playing : click / Space
    playing --> dead : collision with obstacle
    playing --> win : progress = 100%
    dead --> playing : click / Space (after 500ms)
    win --> start : click / Space
```

---

## Components and Interfaces

### `App` (React component)
- Holds `gameState` (`'start' | 'playing' | 'dead' | 'win'`) and `attemptCounter` in React state.
- Renders `<GameCanvas>` always (keeps canvas alive), overlays the appropriate screen component on top.

### `GameCanvas` (React component)
- Owns a `<canvas>` ref and all mutable game refs (cube position, velocity, scroll offset, frame id).
- Exposes `startGame()`, `stopGame()`, `resetGame()` imperative handles via `useImperativeHandle`.
- Registers and cleans up input event listeners.
- Runs the game loop via `requestAnimationFrame`.

### `PhysicsEngine` (module — pure functions)
```js
// Returns next cube state given current state and delta time
updatePhysics(cubeState, levelData, deltaTime, jumpRequested) => { cubeState, event }
// event: null | 'death' | 'win'

// AABB overlap test
checkAABB(rectA, rectB) => boolean

// Shrink cube rect to 80% hitbox
getHitbox(cubeRect) => rect
```

### `Renderer` (module — imperative Canvas functions)
```js
drawFrame(ctx, { cubeState, levelData, scrollX, canvasWidth, canvasHeight }) => void
drawBackground(ctx, ...) => void
drawGround(ctx, ...) => void
drawCube(ctx, cubeState) => void
drawObstacle(ctx, obstacle) => void
drawPlatform(ctx, platform) => void
```

### `AudioManager` (module)
```js
init() => Promise<void>          // loads track, detects Web Audio support
play() => void
stop() => void
restart() => void
isSupported() => boolean
```

### `HUD` (React component)
- Receives `progress` (0–100) and `attempt` as props.
- Renders as a CSS overlay (position absolute) on top of the canvas.

### Screen Components
- `StartScreen` — level name + "Press Space or Click to Start"
- `DeathScreen` — progress %, attempt count, restart prompt (disabled for first 500ms)
- `WinScreen` — total attempts, replay prompt

### `levelData` (static module)
```js
// Array of obstacle/platform descriptors
export const LEVEL_DATA = [ ... ]
export const LEVEL_LENGTH_PX = 52500  // ~150s × 350px/s
```

---

## Data Models

### Cube State
```js
{
  x: number,          // fixed screen x (~20% of canvas width)
  y: number,          // current y position (pixels from top)
  vy: number,         // vertical velocity (px/s, negative = up)
  rotation: number,   // degrees, clockwise
  onGround: boolean,
  width: number,      // visual size (e.g. 40px)
  height: number,
}
```

### Scroll State
```js
{
  scrollX: number,    // how many pixels the level has scrolled (= cube world x)
}
```

### Level Object (Obstacle or Platform)
```js
{
  type: 'spike' | 'block' | 'platform',
  x: number,          // world x position (left edge)
  y: number,          // world y position (top edge, from canvas top)
  width: number,
  height: number,
}
```

### Game State (held in React)
```js
{
  screen: 'start' | 'playing' | 'dead' | 'win',
  attemptCounter: number,
  lastProgress: number,   // progress % at time of death, shown on DeathScreen
}
```

### Input State (ref, not React state)
```js
{
  jumpRequested: boolean,  // set true by any input event, consumed each frame
}
```

### Audio State
```js
{
  supported: boolean,      // Web Audio API available
  source: AudioBufferSourceNode | HTMLAudioElement | null,
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Cube horizontal speed invariant

*For any* delta time value during active gameplay, the cube's world x position (scrollX) should increase by exactly `350 * deltaTime` pixels, regardless of any player input.

**Validates: Requirements 2.1, 2.2, 2.3**

---

### Property 2: Jump input handling

*For any* cube state, a jump input applied when the cube is on the ground should set `vy` to `-600`; the same input applied when the cube is airborne should leave `vy` unchanged.

**Validates: Requirements 3.1, 3.2**

---

### Property 3: Gravity acceleration

*For any* airborne cube state and any positive delta time, the physics update should increase `vy` by exactly `1400 * deltaTime` (downward).

**Validates: Requirements 3.3**

---

### Property 4: Ground landing resets velocity

*For any* cube state where the updated y position would exceed the ground level, the physics engine should clamp y to the ground, set `vy` to zero, and set `onGround` to true.

**Validates: Requirements 3.4**

---

### Property 5: Airborne rotation rate

*For any* airborne cube state and any positive delta time, the cube's rotation should increase by exactly `360 * deltaTime` degrees; on landing, the rotation should be snapped to the nearest multiple of 90 degrees.

**Validates: Requirements 3.5**

---

### Property 6: Obstacle collision triggers death

*For any* cube hitbox (80% of visual size) and any obstacle bounding box, when the two rectangles overlap (AABB test), the physics update should return a `'death'` event.

**Validates: Requirements 5.1, 5.5**

---

### Property 7: Platform top landing

*For any* cube approaching a platform from above (cube bottom was above platform top in the previous frame and overlaps in the current frame), the physics engine should land the cube on top of the platform and set `vy` to zero.

**Validates: Requirements 5.2**

---

### Property 8: Platform side/bottom collision triggers death

*For any* cube whose hitbox overlaps the side or bottom face of a platform (not the top surface from above), the physics engine should return a `'death'` event.

**Validates: Requirements 5.3**

---

### Property 9: Hitbox is 80% of visual size

*For any* cube with visual dimensions `(w, h)`, `getHitbox` should return a rectangle with dimensions `(0.8w, 0.8h)` centered on the cube's visual center.

**Validates: Requirements 5.5**

---

### Property 10: Death increments attempt counter

*For any* attempt counter value `n`, triggering a death should result in the attempt counter becoming `n + 1`.

**Validates: Requirements 6.4**

---

### Property 11: Screens display attempt count

*For any* attempt counter value, the Death Screen, HUD (during gameplay), and Win Screen should each display that exact value.

**Validates: Requirements 6.3, 8.2, 9.2**

---

### Property 12: Death screen input lockout

*For any* restart input received within 500 milliseconds of a death event, the game should remain in the `'dead'` state and not transition to `'playing'`.

**Validates: Requirements 6.6**

---

### Property 13: Progress calculation

*For any* scroll position `scrollX` and level length `LEVEL_LENGTH_PX`, the displayed progress should equal `Math.round((scrollX / LEVEL_LENGTH_PX) * 100)`, clamped to [0, 100].

**Validates: Requirements 8.1**

---

### Property 14: Multiple simultaneous inputs treated as one jump

*For any* combination of simultaneous Space, click, and touch inputs in a single frame, the physics engine should apply at most one jump (i.e., `vy` is set to `-600` exactly once, not multiple times).

**Validates: Requirements 11.4**

---

## Error Handling

### Audio Fallback
- `AudioManager.init()` wraps `AudioContext` construction in a try/catch. If unavailable, `isSupported()` returns `false` and the manager uses an `<audio>` element instead.
- A visible warning banner is shown to the player when the fallback is active (rendered by `App`).

### Asset Loading Failure
- If the audio file fails to load (network error), the game still starts but plays silently. A console warning is emitted and the warning banner is shown.

### Animation Frame Cancellation
- `cancelAnimationFrame` is always called in the `useEffect` cleanup of `GameCanvas` to prevent double-loop bugs during React StrictMode double-invocation.

### Input During Wrong State
- All input handlers check the current game state before acting. Jump inputs during `'start'`, `'dead'`, or `'win'` states are ignored (except the state-transition click/Space which is handled by the screen components).

### Out-of-Bounds Cube Position
- If the cube's y position somehow goes above the canvas top (e.g., extreme upward velocity), it is clamped to `y = 0` to prevent rendering artifacts.

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. Unit tests cover specific examples, integration points, and edge cases. Property-based tests verify universal correctness across randomized inputs.

### Unit Tests (Jest + React Testing Library)

Focus areas:
- `App` initial render shows `StartScreen` with correct text (Requirements 1.1, 1.2)
- State transitions: start → playing, playing → dead, playing → win, dead → playing, win → start (Requirements 1.3, 6.1, 6.5, 9.1, 9.3)
- `attemptCounter` initializes to 1 (Requirement 1.4)
- `AudioManager.init()` falls back to `<audio>` when `AudioContext` is undefined (Requirement 7.5)
- `AudioManager.stop()` is called on death; `AudioManager.restart()` is called on restart (Requirements 7.2, 7.3)
- `LEVEL_DATA` is non-empty and `LEVEL_LENGTH_PX` is a positive number (Requirements 4.1, 4.5)
- Input event listeners: Space keydown, mousedown, touchstart each set `jumpRequested = true` (Requirements 11.1, 11.2, 11.3)
- Space keydown calls `preventDefault` during active gameplay (Requirement 11.5)

### Property-Based Tests (fast-check)

Each property test runs a minimum of **100 iterations**. Each test is tagged with a comment in the format:
`// Feature: geometry-dash-stereo-madness, Property N: <property text>`

| Property | Test Description |
|----------|-----------------|
| P1 | Generate random `dt` values; assert `scrollX` increases by `350 * dt` |
| P2 | Generate random cube states (grounded/airborne); assert jump input behavior |
| P3 | Generate random airborne states and `dt`; assert `vy` increases by `1400 * dt` |
| P4 | Generate states where updated y > groundY; assert clamping and `vy = 0` |
| P5 | Generate airborne states and `dt`; assert rotation delta = `360 * dt`; generate landing states and assert snap to nearest 90° |
| P6 | Generate overlapping cube/obstacle rect pairs; assert `'death'` event returned |
| P7 | Generate cube states approaching platform top; assert landing behavior |
| P8 | Generate cube states overlapping platform sides/bottom; assert `'death'` event |
| P9 | Generate random cube dimensions; assert `getHitbox` returns 80% centered rect |
| P10 | Generate random attempt counts; assert death increments by exactly 1 |
| P11 | Generate random attempt counts; assert each screen component renders the value |
| P12 | Generate timestamps < 500ms after death; assert restart input is ignored |
| P13 | Generate random `scrollX` values; assert progress formula output |
| P14 | Generate random combinations of simultaneous inputs; assert `vy` set at most once |

### Test File Structure

```
src/
  __tests__/
    App.test.jsx          # screen transitions, initial state
    PhysicsEngine.test.js # unit + property tests for physics
    AudioManager.test.js  # fallback, stop/restart behavior
    Renderer.test.js      # smoke tests for draw functions
    levelData.test.js     # structural checks on level data
    HUD.test.jsx          # progress formula, attempt display
    InputHandler.test.js  # event listener behavior
```
