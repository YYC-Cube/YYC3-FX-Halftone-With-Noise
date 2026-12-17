Improve the Halftone Motion Generator so the dot field is driven by shapes instead of a rectangular noise mask.

Shape input

Add the ability to use a shape as the source for the halftone pattern.

Users should be able to upload an SVG or PNG image.

For SVG shapes, generate dots using a hexagonal grid and keep only points that fall inside the path.

For PNG images, use the image alpha or brightness to determine where dots should appear.

Dot density should follow the shape intensity so brighter areas produce larger or denser dots.

Halftone generation

Replace the current rectangular noise mask with shape-driven dot placement.

Generate the grid first, then test each grid point against the shape mask before placing a dot.

Dots should scale slightly based on mask brightness to produce smooth density gradients.

Cursor interaction

Remove any visible cursor rendering.

The cursor should act as an invisible influence field.

Compute the distance between each dot and the cursor position.

Use a smooth falloff function so dots closer to the cursor become slightly larger and brighter.

The cursor interaction should not create a solid circle. Instead the effect should appear as a cluster of halftone dots becoming denser and brighter.

Motion

Reduce excessive noise distortion and use subtle wave-based motion so the halftone field moves smoothly without destroying the shape structure.

UI changes

Add a Shape Source section with options:

Upload SVG
Upload PNG
Procedural noise

Keep the interface minimal and maintain the dark technical visual style.

Goal

The halftone generator should produce dot patterns that follow uploaded shapes and allow the cursor to create smooth clusters of larger dots without rendering any visible circle.
