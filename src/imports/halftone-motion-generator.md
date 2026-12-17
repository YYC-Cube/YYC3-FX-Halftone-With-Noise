Build a WebGL design tool called Halftone Motion Generator.

The tool generates animated halftone dot fields that behave like a fluid surface.

Layout

Left sidebar with controls.
Large WebGL canvas on the right.

Visual System

The canvas contains thousands of dots arranged in a grid. Each dot is rendered using WebGL instanced geometry for high performance.

Dots change their size, brightness, and slight position based on procedural noise to create a wave-like animated surface.

Add cursor interaction.

When the cursor moves across the canvas it should influence nearby dots by increasing their brightness, density, and size.

The cursor should also leave a fading trail.

Implement the trail by storing the last several cursor positions and applying a decay function so the influence fades over time. This should create a comet-like tail effect as the cursor moves.

Controls

Halftone
Dot Size
Grid Density
Spacing

Motion
Wave Speed
Wave Scale
Distortion

Cursor Interaction
Influence Radius
Brightness Boost
Trail Length
Trail Decay

Lighting
Contrast
Glow Intensity

Rendering

Use Three.js and WebGL with instanced buffer geometry so the system can render at least 50,000 dots smoothly at 60fps.

UI Style

Use a minimal dark interface with a retro technical aesthetic and monospaced typography.

Export Options

MP4
GIF
WebGL embed

Goal

The final visual should resemble a dynamic halftone particle field where the cursor movement creates brighter dense regions that gradually fade into a trailing pattern.
