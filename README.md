# uCity

A [Game Companion](https://game-companion.github.io/) for uCity (Game Boy Color). The whole city beside the small screen of the game: homes, shops, industry, roads and water, changing as soon as you build. Three views, one touch away: the city, its traffic and its problems.

uCity is a free game: anyone can try this companion.

## Use it

1. Get the game, free, from [its author's page](https://github.com/AntonioND/ucity/releases/tag/v1.3). The version is 1.3, `ucity.gbc` or `ucity_compat.gbc`.
2. Download [`ucity.companion`](https://github.com/Game-Companion/ucity/releases/latest/download/ucity.companion) and put it in the folder of the game.
3. Start the game in an emulator that shows companions of Game Boy Color games. [OmniRetro](https://neolao.github.io/OmniRetro/) does from the version after 0.29.0.

Where there is little room, the map takes it all: touch it to go to the next view.

Tried on an Android emulator with the Gambatte and mGBA cores, on the first scenario of the game. It changes nothing in the game.

## What the views show

| View | What it shows |
|---|---|
| City | what each square holds |
| Traffic | roads and rails: light, busy, or jammed from the level where the game itself counts a jam |
| Problems | buildings without electricity, without services (police, firemen, hospital), without schools, or too polluted. One colour a building, the first of this list |

The game measures traffic and problems month after month: both views change when a month ends.

## Work on it

The `companion/` folder holds everything. Change it, open it in the simulator of Game Companion and press Pack to get the `.companion` file, then start the game with it. The simulator runs no game: there, this companion only says that it waits for a city.

| File | What it does |
|---|---|
| `companion.json` | the game it is for |
| `city.js` | what the memory means: addresses, kinds of squares, problems |
| `map.js` | draws the map |
| `companion.js` | follows the game and redraws |

## Credits

[uCity](https://github.com/AntonioND/ucity) is by Antonio Niño Díaz (GPL 3.0 or later). The addresses come from its source. This companion is under the MIT licence.

No part of the game is included: the map is drawn from its memory, with colours of our own.
