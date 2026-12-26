# MacBurner Live

MacBurner Live is a browser runner. Jump street barriers and torch burgers, fries, and cola as you race through the city.

## Play

[Play MacBurner Live on GitHub Pages](https://strzelcu.github.io/mac-burner/)

Run `npm start` with Node.js 20 or newer and open <http://localhost:3000>. There are no dependencies to install. The `public/` directory can also be served by any static web host.

| Action | Keyboard | On screen |
| --- | --- | --- |
| Start or continue | Enter | Select the main button |
| Jump | Space or Up Arrow | Jump |
| Burn | X | Burn |
| Pause or resume | Esc | Pause or Resume |

Your runner moves automatically. Items glow within reach of your flame. Fries are worth 50 points, burgers 100, and cola 150. Jump to reach cola and other high targets. You have three lives per level. If you run out, you can retry the current course.

The optional Outside Bonus is a five-minute walk, easy jog, and walk. Start the loop, pocket your phone, and check in when you get back to equip golden laces on your arcade runner. The timer follows elapsed time when the tab is in the background. Your browser session remembers the timer, the arcade score you left with, and your laces.

Each course has its own 8-bit soundtrack. Music and sound effects begin when you start a run. Use the Sound button in the header to mute both. If your browser asks for a tap to enable playback, select **Tap for sound**.

The game uses JavaScript, the Canvas 2D API, and Web Audio. The [Barlow Condensed font](public/assets/barlow-license.txt) is distributed under the SIL Open Font License.

Run `node scripts/render-soundtrack.mjs` with FFmpeg installed to regenerate the new course loops.

## Deployment

The GitHub Actions Pages workflow publishes `public/` on pushes to `main`. It can also be run manually from the Actions tab.
