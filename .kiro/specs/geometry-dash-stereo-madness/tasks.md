# Implementation Plan: Geometry Dash Stereo Madness Clone

## Overview

Implement a browser-based Geometry Dash Stereo Madness clone in React JS using an HTML5 Canvas renderer, a requestAnimationFrame game loop, pure-function physics engine, Web Audio API audio manager, and static level data. React manages screen state; the hot path runs imperatively via refs.

## Tasks

- [x] 1. Project setup and core data structures
  - Initialize a React app (Vite or Create React App) with the required dependencies: `fast-check`, `jest`, `@testing-library/react`
  - Create `src/levelData.js` exporting `LEVEL_DATA` (array of obstacle/platform objects) and `LEVEL_LENGTH_PX = 52500`
  - Define the level object shape: `{ type: 'spike'|'block'|'platform', x, y, width, height }`
  - Author a representative set of obstacles and platforms approximating the Stereo Madness layout, aligned to the track's beats
  - _Requirements: 4.1, 4.2, 4.5, 7.4_

  - [ ]* 1.1 Write unit tests for levelData
    - Assert `LEVEL_DATA` is a non-empty array
    - Assert `LEVEL_LENGTH_PX` is a positive number
    - Assert every entry has required fields (`type`, `x`, `y`, `width`, `height`)
    - _Requirements: 4.1, 4.5_

- [x] 2. Physics engine — core functions
  - Create `src/PhysicsEngine.js` with pure exported functions: `getHitbox`, `checkAABB`, `updatePhysics`
  - `getHitbox(cubeRect)` returns a rect with 80% dimensions centered on the cube's visual center
  - `checkAABB(rectA, rectB)` returns true when the two axis-aligned rectangles overlap
  - `updatePhysics(cubeState, levelData, deltaTime, jumpRequested, groundY)` returns `{ cubeState, event }` where event is `null | 'death' | 'win'`
  - Implement horizontal scroll: `scrollX += 350 * deltaTime`
  - Implement jump: if `onGround && jumpRequested` set `vy = -600`; ignore jump if airborne
  - Implement gravity: if airborne, `vy += 1400 * deltaTime`
  - Implement ground clamping: if `y >= groundY`, set `y = groundY`, `vy = 0`, `onGround = true`
  - Implement airborne rotation: `rotation += 360 * deltaTime`; on landing snap to nearest 90°
  - Implement collision detection against all level objects each frame
  - Implement win detection: when `scrollX >= LEVEL_LENGTH_PX` return `'win'` event
  - _Requirements: 2.1, 3.1, 3.2, 3.3, 3.4, 3.5, 5.1, 5.2, 5.3, 5.4, 5.5, 9.1_

  - [ ]* 2.1 Write property test P9 — hitbox is 80% of visual size
    - **Property 9: getHitbox returns (0.8w, 0.8h) centered rect for any cube dimensions**
    - **Validates: Requirements 5.5**

  - [ ]* 2.2 Write property test P1 — cube horizontal speed invariant
    - **Property 1: scrollX increases by exactly 350 * dt for any dt during active gameplay**
    - **Validates: Requirements 2.1, 2.2, 2.3**

  - [ ]* 2.3 Write property test P2 — jump input handling
    - **Property 2: jump on ground sets vy to -600; jump while airborne leaves vy unchanged**
    - **Validates: Requirements 3.1, 3.2**

  - [ ]* 2.4 Write property test P3 — gravity acceleration
    - **Property 3: vy increases by exactly 1400 * dt for any airborne state and positive dt**
    - **Validates: Requirements 3.3**

  - [ ]* 2.5 Write property test P4 — ground landing resets velocity
    - **Property 4: when updated y >= groundY, y is clamped, vy set to 0, onGround set to true**
    - **Validates: Requirements 3.4**

  - [ ]* 2.6 Write property test P5 — airborne rotation rate and landing snap
    - **Property 5: rotation increases by 360 * dt while airborne; snaps to nearest 90° on landing**
    - **Validates: Requirements 3.5**

  - [ ]* 2.7 Write property test P6 — obstacle collision triggers death
    - **Property 6: overlapping cube hitbox and obstacle bounding box returns 'death' event**
    - **Validates: Requirements 5.1, 5.5**

  - [ ]* 2.8 Write property test P7 — platform top landing
    - **Property 7: cube approaching platform from above lands on top and vy set to zero**
    - **Validates: Requirements 5.2**

  - [ ]* 2.9 Write property test P8 — platform side/bottom collision triggers death
    - **Property 8: cube hitbox overlapping platform side or bottom returns 'death' event**
    - **Validates: Requirements 5.3**

  - [ ]* 2.10 Write property test P14 — multiple simultaneous inputs treated as one jump
    - **Property 14: any combination of simultaneous inputs applies vy = -600 at most once**
    - **Validates: Requirements 11.4**

- [x] 3. Checkpoint — physics engine
  - Ensure all physics tests pass, ask the user if questions arise.

- [x] 4. Audio manager
  - Create `src/AudioManager.js` with `init()`, `play()`, `stop()`, `restart()`, `isSupported()` functions
  - `init()` attempts to construct `AudioContext` and fetch/decode the audio file; on failure falls back to `<audio>` element
  - `isSupported()` returns false when Web Audio API is unavailable
  - `play()` / `stop()` / `restart()` operate on whichever backend is active
  - _Requirements: 7.1, 7.2, 7.3, 7.5_

  - [ ]* 4.1 Write unit tests for AudioManager
    - Assert `init()` falls back to `<audio>` when `AudioContext` is undefined
    - Assert `stop()` halts playback and `restart()` resets to beginning
    - _Requirements: 7.2, 7.3, 7.5_

- [x] 5. Renderer
  - Create `src/Renderer.js` with imperative Canvas 2D functions: `drawFrame`, `drawBackground`, `drawGround`, `drawCube`, `drawObstacle`, `drawPlatform`
  - `drawBackground`: dark gradient or solid dark color
  - `drawGround`: continuous horizontal surface spanning full level length (offset by scrollX)
  - `drawCube`: colored square with inner grid pattern; apply rotation transform
  - `drawObstacle`: triangle (spike) or rectangle (block) in yellow/white
  - `drawPlatform`: solid rectangle
  - `drawFrame` composes all draw calls in correct order
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 4.3, 4.4_

  - [ ]* 5.1 Write smoke tests for Renderer
    - Mock a Canvas 2D context and assert each draw function calls the expected Canvas API methods without throwing
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 6. HUD component
  - Create `src/HUD.jsx` as a CSS-positioned overlay (position absolute, top/left corner)
  - Accept `progress` (0–100 integer) and `attempt` as props
  - Display "Progress: X%" and "Attempt: N" without obstructing the central gameplay area
  - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [ ]* 6.1 Write property test P13 — progress calculation
    - **Property 13: displayed progress equals Math.round((scrollX / LEVEL_LENGTH_PX) * 100) clamped to [0, 100]**
    - **Validates: Requirements 8.1**

  - [ ]* 6.2 Write property test P11 — screens display attempt count
    - **Property 11: HUD renders the exact attempt counter value passed as prop**
    - **Validates: Requirements 8.2**

- [x] 7. Screen components
  - Create `src/screens/StartScreen.jsx`: display "Stereo Madness" and "Press Space or Click to Start"
  - Create `src/screens/DeathScreen.jsx`: display progress %, attempt count, restart prompt; disable input for first 500ms via `Date.now()` timestamp comparison
  - Create `src/screens/WinScreen.jsx`: display total attempts and replay prompt
  - _Requirements: 1.1, 1.2, 6.2, 6.3, 6.6, 9.2, 9.3_

  - [ ]* 7.1 Write property test P12 — death screen input lockout
    - **Property 12: restart input received within 500ms of death keeps game in 'dead' state**
    - **Validates: Requirements 6.6**

  - [ ]* 7.2 Write property test P10 — death increments attempt counter
    - **Property 10: triggering death from any attempt counter n results in n + 1**
    - **Validates: Requirements 6.4**

  - [ ]* 7.3 Write unit tests for screen components
    - Assert `StartScreen` renders level name and prompt text
    - Assert `DeathScreen` renders progress % and attempt count
    - Assert `WinScreen` renders total attempts
    - _Requirements: 1.1, 1.2, 6.2, 6.3, 9.2_

- [x] 8. Checkpoint — screens and HUD
  - Ensure all screen and HUD tests pass, ask the user if questions arise.

- [x] 9. GameCanvas component and game loop
  - Create `src/GameCanvas.jsx` with a `<canvas>` ref and mutable refs for cube state, scrollX, frameId, inputState
  - Implement `useEffect` to register/clean up input event listeners (keydown Space, mousedown, touchstart on canvas)
  - Space keydown calls `preventDefault` during active gameplay
  - All input handlers set `inputState.jumpRequested = true`; multiple simultaneous inputs collapse to one flag
  - Implement the `requestAnimationFrame` game loop: compute `deltaTime`, call `updatePhysics`, call `drawFrame`, update HUD progress, consume `jumpRequested`
  - On `'death'` event: cancel animation frame, call `AudioManager.stop()`, call `onDeath(progress)` callback
  - On `'win'` event: cancel animation frame, call `AudioManager.stop()`, call `onWin()` callback
  - Expose `startGame()`, `stopGame()`, `resetGame()` via `useImperativeHandle`
  - Cancel animation frame in `useEffect` cleanup to prevent double-loop in React StrictMode
  - _Requirements: 2.1, 2.2, 3.1, 5.4, 7.1, 7.2, 10.5, 10.6, 11.1, 11.2, 11.3, 11.4, 11.5_

  - [ ]* 9.1 Write unit tests for input handler behavior
    - Assert Space keydown, mousedown, and touchstart each set `jumpRequested = true`
    - Assert Space keydown calls `preventDefault` during active gameplay
    - _Requirements: 11.1, 11.2, 11.3, 11.5_

- [x] 10. App shell — wire everything together
  - Create `src/App.jsx` holding `gameState` (`'start'|'playing'|'dead'|'win'`), `attemptCounter` (init 1), and `lastProgress` in React state
  - Render `<GameCanvas>` always; overlay the correct screen component based on `gameState`
  - Show Web Audio fallback warning banner when `AudioManager.isSupported()` is false
  - On start: call `gameCanvasRef.current.startGame()` and `AudioManager.play()`
  - On death: increment `attemptCounter`, set `lastProgress`, transition to `'dead'`
  - On restart (after 500ms lockout): call `gameCanvasRef.current.resetGame()` and `AudioManager.restart()`, transition to `'playing'`
  - On win: transition to `'win'`
  - On win-screen replay: reset `attemptCounter` to 1, transition to `'start'`
  - _Requirements: 1.3, 1.4, 6.1, 6.4, 6.5, 7.1, 7.2, 7.3, 7.5, 9.1, 9.4_

  - [ ]* 10.1 Write unit tests for App state transitions
    - Assert initial render shows `StartScreen` with attempt counter = 1
    - Assert start → playing, playing → dead, playing → win, dead → playing, win → start transitions
    - Assert `AudioManager.stop()` called on death and `AudioManager.restart()` called on restart
    - _Requirements: 1.1, 1.3, 1.4, 6.1, 6.5, 7.2, 7.3, 9.1, 9.4_

- [x] 11. Final checkpoint — full integration
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use `fast-check` with a minimum of 100 iterations each
- Unit tests use Jest + React Testing Library
- The game loop and rendering run entirely outside React's render cycle via refs for 60 fps performance
