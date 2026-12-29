# LAST ZONE — Battle Royale Survival

A browser-based third-person 3D survival prototype by Code With Piyush.

## Current build
- Three.js 3D training island with trees, rocks, buildings and terrain
- Third-person player character and follow camera
- Keyboard movement, mouse camera look and pointer-lock aiming on desktop
- Touch joystick, jump and fire controls on mobile
- Training targets, hit detection, health HUD and a first safe-zone shrink prototype
- Responsive HUD for phone and desktop screens

## Run locally
Because the game uses JavaScript modules, serve this folder through a local web server. For example, with Node.js installed:

```bash
npx serve .
```

Then open the local URL in a modern browser. The Three.js module is loaded from jsDelivr, so an internet connection is required.

## Controls
| Action | Desktop | Mobile |
|---|---|---|
| Move | W A S D / Arrow keys | Left joystick |
| Look | Mouse | Touch-drag on the open game view (camera look is being refined) |
| Jump | Space | Jump button |
| Fire | Click | Fire button |
| Pause | Pause icon | Pause icon |

## Roadmap
1. Refine touch camera look and movement collision.
2. Add proper bot behavior, loot pickups and weapon switching.
3. Add a complete shrinking safe-zone match loop and win/lose states.
4. Optimize graphics and controls for a wider range of Android devices.
5. Explore online multiplayer only after the single-player build is stable.

This is an original fictional arcade game prototype.