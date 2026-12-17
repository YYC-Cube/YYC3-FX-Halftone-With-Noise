Update the Halftone Motion Generator to fix the cursor interaction behavior and improve the halftone visual quality.

Cursor behavior

The cursor should not render as a visible object. Remove the white circular blob currently drawn at the cursor position.

The cursor should only act as an invisible influence field that affects the halftone dots.

Use the cursor position to calculate a distance field that modifies dot size, brightness, and subtle position offset.

Dots near the cursor should gradually become larger and brighter, forming a natural cluster of denser halftone dots.

Dots should smoothly return to their original state when the cursor moves away.

Use a smooth falloff function so the interaction fades naturally instead of having a hard circular edge.

Example influence model

distance = length(dotPosition - cursorPosition)

influence = smoothstep(radius, 0, distance)

Apply the influence value to:

dot size increase
dot brightness increase
optional small positional offset

Do not draw any visible shape for the cursor.

Halftone dot behavior

Keep the halftone grid stable and subtle by default.

Dots should slightly react to the existing motion system, but the movement should remain calm and refined.

Reduce excessive wave distortion so the halftone pattern feels structured rather than chaotic.

Visual improvements

Ensure dots render as clean circular points instead of squares or blurry shapes.

Adjust the shader so dot brightness increases smoothly near the cursor instead of creating a harsh white region.

Add a slight falloff curve such as pow(influence, 2.0) to soften the edge of the interaction field.

UI changes

Keep the interface minimal and clean with a dark grey background.

Controls should remain readable and organized into sections:

Color
Dot Size
Grid Density
Spacing

Motion
Wave Speed
Wave Scale
Distortion

Cursor
Influence Radius
Influence Strength

Export
Record WebM
Export GIF
Copy Embed Code

Goal

The final interaction should feel like an invisible magnetic field where the cursor causes nearby halftone dots to become denser, brighter, and slightly larger, similar to premium WebGL halftone hero animations used in modern landing pages.
