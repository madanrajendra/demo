# Atelier Pigments — Premium Architectural Coatings

An award-winning, immersive digital scrollytelling experience designed for a luxury wall coatings atelier. Explore slaked lime washes, polished Venetian plasters, and chalky velvet mattes through a pinned narrative scroll, interactive 3D canisters, and real-time room visuals.

🔗 **Vite Local Server**: `http://localhost:3000/`

---

## Key Premium Features

1. **Pinned Narrative Scrollytelling**: Desktop viewports pin the browser in place, utilizing GSAP ScrollTrigger timeline scrubbing to guide users through 5 chapters (Vision, Origin, Formulation, Canvas, Swatches).
2. **Interactive Liquid Paint Bleed Canvas**: A high-performance canvas background maps mouse and touch vectors, rendering expanding watercolor-like paint trails behind content.
3. **3D Canister Interactivity**: 
   - **Hero/Dashboard**: Features lid unscrewing animations, floating 3D caps, and liquid ripples.
   - **Catalog Cards**: Hovering over cards automatically spins and lifts caps to reveal coverage colors.
4. **Textured Roller Brush Swipe**: Applying paint to the room visualizer launches curving Bezier fluid streams that trigger left-to-right roller sweeps across the bedroom wall.
5. **3D Depth-Snap Typography**: Header titles reveal letter-by-letter with a 3D perspective flip-up and deep blur-in snap focus.
6. **Unified Swatch Drawer**: Curate sample finishes into a persistent sliding drawer cart.

---

## Tech Stack

- **Core**: HTML5, Vanilla JavaScript, CSS3
- **Animations**: GSAP (GreenSock Animation Platform), ScrollTrigger
- **Scroll Physics**: Lenis Smooth Scroll
- **Bundler**: Vite
