# MacBurner

MacBurner is a two-level browser runner. Jump street barriers and torch airborne burgers as you race through Sunset Strip and Midnight Mile.

## Play

[Play MacBurner on GitHub Pages](https://strzelcu.github.io/mac-burner/)

Run `npm start` with Node.js 20 or newer and open <http://localhost:3000>. There are no dependencies to install. The `public/` directory can also be served by any static web host.

| Action | Keyboard | On screen |
| --- | --- | --- |
| Start, continue, or replay | Enter | Select the main button |
| Jump | Space or Up Arrow | Jump |
| Burn | X | Burn |
| Pause or resume | Esc | Pause or Resume |

Your runner moves automatically. A burger glows when it comes within reach of your flame. Jump to reach the higher burgers and earn 100 points for each one you burn. You have three lives per level. If you run out, you can retry the current course.

Finish both levels to see **Stop playing and go running.** Your sneakers have been waiting.

The game uses JavaScript, the Canvas 2D API, and Web Audio. Sound effects are off when the page loads. The [Barlow Condensed font](public/assets/barlow-license.txt) is distributed under the SIL Open Font License.

## Deployment

The GitHub Actions Pages workflow publishes `public/` on pushes to `main`. It can also be run manually from the Actions tab.
