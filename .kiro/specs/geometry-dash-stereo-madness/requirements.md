# Requirements Document

## Introduction

A browser-based Geometry Dash clone built in React JS (JavaScript) that replicates the "Stereo Madness" level experience. The game features a cube character that auto-runs from left to right across a side-scrolling level. The player taps or clicks to make the cube jump over obstacles. The level layout and difficulty are synchronized to the Stereo Madness music track. The game ends when the cube collides with an obstacle (death) or successfully reaches the end of the level (completion).

## Glossary

- **Game**: The React JS application implementing the Stereo Madness clone.
- **Player**: The human interacting with the Game via keyboard or mouse/touch input.
- **Cube**: The square player-controlled character that auto-runs and can jump.
- **Level**: The full scrolling stage representing Stereo Madness, containing all obstacles and platforms.
- **Obstacle**: A spike or block that causes the Cube to die on collision.
- **Platform**: A solid surface the Cube can land on and run across.
- **Ground**: The baseline floor platform that the Cube runs along by default.
- **Jump**: The upward arc motion applied to the Cube when the Player inputs a tap or click.
- **Gravity**: The constant downward force applied to the Cube that pulls it back to the Ground or a Platform.
- **Collision**: The overlap between the Cube's bounding box and an Obstacle or Platform bounding box.
- **Death**: The game state triggered when the Cube collides with an Obstacle.
- **Attempt**: A single run of the Level from start to finish or until Death.
- **Progress**: The percentage of the Level the Cube has traversed in the current Attempt.
- **Checkpoint**: Not applicable in Stereo Madness normal mode — the Cube always restarts from the beginning.
- **Music_Player**: The audio subsystem responsible for playing and synchronizing the Stereo Madness track.
- **Renderer**: The React component responsible for drawing the Game world to the screen each frame.
- **Physics_Engine**: The subsystem that calculates Gravity, Jump velocity, and Collision detection each frame.
- **Game_Loop**: The requestAnimationFrame-based loop that drives Physics_Engine and Renderer updates.
- **HUD**: The heads-up display showing the current Attempt number and Progress percentage.
- **Start_Screen**: The initial screen shown before the Player begins an Attempt.
- **Death_Screen**: The screen shown briefly after a Death before restarting.
- **Win_Screen**: The screen shown when the Player completes the Level.
- **Attempt_Counter**: The integer tracking how many Attempts the Player has made in the current session.

---

## Requirements

### Requirement 1: Game Initialization and Start Screen

**User Story:** As a Player, I want to see a start screen before the game begins, so that I can prepare before the level starts.

#### Acceptance Criteria

1. THE Game SHALL display the Start_Screen when the application first loads.
2. THE Start_Screen SHALL display the level name "Stereo Madness" and a prompt instructing the Player to click or press Space to begin.
3. WHEN the Player clicks the screen or presses the Space key on the Start_Screen, THE Game SHALL transition from the Start_Screen to the active gameplay state and begin the Game_Loop and Music_Player simultaneously.
4. THE Attempt_Counter SHALL be initialized to 1 when the Game first loads.

---

### Requirement 2: Auto-Running Cube Movement

**User Story:** As a Player, I want the cube to automatically run forward, so that I can focus entirely on timing my jumps.

#### Acceptance Criteria

1. WHILE the Game is in the active gameplay state, THE Cube SHALL move horizontally to the right at a constant speed of 350 pixels per second relative to the Level.
2. WHILE the Game is in the active gameplay state, THE Renderer SHALL scroll the Level leftward at the same rate as the Cube's horizontal speed, keeping the Cube at a fixed horizontal position on screen (approximately 20% from the left edge of the viewport).
3. THE Cube SHALL NOT be controllable in the horizontal direction by the Player at any time.

---

### Requirement 3: Jump Mechanics

**User Story:** As a Player, I want to tap or click to make the cube jump, so that I can avoid obstacles.

#### Acceptance Criteria

1. WHEN the Player presses the Space key or clicks/taps the game canvas while the Cube is on the Ground or a Platform, THE Physics_Engine SHALL apply an upward vertical velocity of 600 pixels per second to the Cube.
2. WHEN the Player presses the Space key or clicks/taps the game canvas while the Cube is airborne, THE Physics_Engine SHALL ignore the input and NOT apply additional velocity.
3. WHILE the Cube is airborne, THE Physics_Engine SHALL apply a constant downward Gravity acceleration of 1400 pixels per second squared to the Cube's vertical velocity.
4. WHEN the Cube's vertical position reaches the Ground level, THE Physics_Engine SHALL set the Cube's vertical velocity to zero and place the Cube on the Ground.
5. THE Cube SHALL rotate clockwise at a rate of 360 degrees per second while airborne and remain at the nearest 90-degree increment when landing.

---

### Requirement 4: Level Layout and Obstacles

**User Story:** As a Player, I want the level to contain obstacles matching Stereo Madness, so that the gameplay feels authentic.

#### Acceptance Criteria

1. THE Level SHALL contain a sequence of Obstacles and Platforms laid out to approximate the Stereo Madness level structure, including spike clusters, elevated platforms, and double-jump sections.
2. THE Level SHALL be represented as a static data structure (array of objects) defining the type, horizontal position, and vertical position of each Obstacle and Platform.
3. THE Renderer SHALL render each Obstacle as a triangle spike or rectangular block using distinct visual styling to differentiate spikes from blocks.
4. THE Renderer SHALL render each Platform as a solid rectangular surface the Cube can land on.
5. THE Level SHALL have a defined total length in pixels corresponding to the full duration of the Stereo Madness track at the Cube's running speed.

---

### Requirement 5: Collision Detection

**User Story:** As a Player, I want the game to accurately detect when I hit an obstacle or land on a platform, so that the game responds correctly to my position.

#### Acceptance Criteria

1. WHEN the Cube's axis-aligned bounding box overlaps with an Obstacle's bounding box, THE Physics_Engine SHALL trigger a Death.
2. WHEN the Cube's axis-aligned bounding box overlaps with the top surface of a Platform from above, THE Physics_Engine SHALL place the Cube on top of the Platform and set vertical velocity to zero.
3. IF the Cube's bounding box overlaps with the side or bottom of a Platform, THEN THE Physics_Engine SHALL treat the collision as an Obstacle collision and trigger a Death.
4. THE Physics_Engine SHALL evaluate Collision detection every frame within the Game_Loop.
5. THE Physics_Engine SHALL use a hitbox that is 80% of the Cube's visual size to provide a small margin of forgiveness on near-misses.

---

### Requirement 6: Death and Restart

**User Story:** As a Player, I want the game to restart quickly after I die, so that I can keep attempting the level.

#### Acceptance Criteria

1. WHEN a Death is triggered, THE Game SHALL stop the Game_Loop and Music_Player immediately.
2. WHEN a Death is triggered, THE Game SHALL display the Death_Screen showing the Progress percentage reached in the current Attempt.
3. THE Death_Screen SHALL display the current Attempt_Counter value.
4. WHEN a Death is triggered, THE Attempt_Counter SHALL be incremented by 1.
5. WHEN the Player clicks or presses Space on the Death_Screen, THE Game SHALL reset the Cube position, Level scroll position, and Music_Player to the beginning and restart the Game_Loop and Music_Player.
6. THE Death_Screen SHALL be displayed for a minimum of 500 milliseconds before accepting Player input to restart, preventing accidental instant restarts.

---

### Requirement 7: Music Synchronization

**User Story:** As a Player, I want the level to be synchronized to the Stereo Madness music, so that the gameplay feels like the original game.

#### Acceptance Criteria

1. THE Music_Player SHALL begin playing the Stereo Madness audio track at the same moment the Game_Loop starts on each Attempt.
2. WHEN a Death is triggered, THE Music_Player SHALL stop playback immediately.
3. WHEN the Player restarts after a Death, THE Music_Player SHALL restart the Stereo Madness track from the beginning in sync with the Game_Loop.
4. THE Level's Obstacle and Platform positions SHALL be authored to align with the beats and musical phrases of the Stereo Madness track.
5. WHERE the browser does not support the Web Audio API, THE Game SHALL fall back to an HTML `<audio>` element for music playback and SHALL display a warning message to the Player.

---

### Requirement 8: Progress Tracking and HUD

**User Story:** As a Player, I want to see my progress through the level, so that I know how far I've gotten.

#### Acceptance Criteria

1. WHILE the Game is in the active gameplay state, THE HUD SHALL display the current Progress percentage, calculated as (Cube's horizontal distance traveled / total Level length) × 100, rounded to the nearest integer.
2. WHILE the Game is in the active gameplay state, THE HUD SHALL display the current Attempt_Counter value.
3. THE HUD SHALL be rendered as an overlay on top of the Renderer output and SHALL NOT obstruct the central gameplay area.
4. THE Progress percentage displayed SHALL update every frame.

---

### Requirement 9: Level Completion (Win Condition)

**User Story:** As a Player, I want to see a win screen when I complete the level, so that I feel rewarded for finishing.

#### Acceptance Criteria

1. WHEN the Cube reaches the end of the Level (Progress equals 100%), THE Game SHALL stop the Game_Loop and Music_Player.
2. WHEN the Level is completed, THE Game SHALL display the Win_Screen.
3. THE Win_Screen SHALL display the total number of Attempts taken to complete the Level.
4. WHEN the Player clicks or presses Space on the Win_Screen, THE Game SHALL reset to the Start_Screen with the Attempt_Counter reset to 1.

---

### Requirement 10: Visual Style

**User Story:** As a Player, I want the game to look like Geometry Dash, so that the experience feels authentic.

#### Acceptance Criteria

1. THE Renderer SHALL render the Ground as a continuous horizontal surface spanning the full Level length.
2. THE Renderer SHALL render the Cube with a distinct color and a visible inner grid pattern to match the Geometry Dash cube aesthetic.
3. THE Renderer SHALL render the background as a dark gradient or solid dark color consistent with the Stereo Madness visual theme.
4. THE Renderer SHALL render Obstacles (spikes) in a contrasting color (yellow or white) against the dark background.
5. THE Game SHALL target a rendering frame rate of 60 frames per second via the Game_Loop using requestAnimationFrame.
6. THE Renderer SHALL use an HTML5 Canvas element as the primary rendering surface.

---

### Requirement 11: Responsive Input Handling

**User Story:** As a Player, I want both keyboard and touch/click input to work, so that I can play on desktop and mobile.

#### Acceptance Criteria

1. THE Game SHALL accept the Space key press as a Jump input on desktop browsers.
2. THE Game SHALL accept a mouse click anywhere on the game canvas as a Jump input on desktop browsers.
3. THE Game SHALL accept a touchstart event anywhere on the game canvas as a Jump input on touch-enabled devices.
4. IF multiple simultaneous inputs are received in the same frame, THEN THE Physics_Engine SHALL treat them as a single Jump input.
5. THE Game SHALL prevent default browser scroll behavior when the Space key is pressed during active gameplay.
