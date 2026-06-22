# Lilith & Glitch Adventures

A mobile-first HTML5 Canvas platformer starring Lilith, a grey British Shorthair, and Glitch, a white Turkish Angora.

## Play locally

Serve the folder with any static web server:

```powershell
python -m http.server 4173
```

Then open `http://localhost:4173`.

Controls:

- Jump: `Space`, `W`, `Arrow Up`, or the on-screen jump button
- Dash: `D`, `Arrow Right`, `Shift`, or the on-screen dash button
- Pause: `P` or `Escape`

## Deploy to Vercel

Import this folder as a Vercel project. No build command or framework preset is required; the project is entirely static.

## Included systems

- Twenty handcrafted levels across Easy, Medium, Hard, and Expert tiers
- Moving and disappearing platforms, collectible stars, and hidden bonus coins
- Collectible coins and local high scores
- Six unlockable costumes
- Seven achievements
- Automatic local progress saving
- Responsive touch controls
- Portrait and landscape phone/tablet support
- Generated sound effects and background music
- Particle effects, parallax scenes, and animated characters
- Installable offline Progressive Web App with iPhone and Android icons

Progress is saved in the browser using `localStorage`.
