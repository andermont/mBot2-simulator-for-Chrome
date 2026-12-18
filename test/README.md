# Testing mBot2 Simulator

Run the following commands from the repository root with Node.js 24. No package installation is required.

| Command | Purpose |
| --- | --- |
| `node test/all.cjs` | Run standalone checks, including icon rendering, block behavior, combinations and reliability. |
| `node test/blocks.cjs --report` | Refresh [block coverage](COVERAGE.md). |
| `node test/compare.cjs --report` | Compare the working tree with Git commit `90cdc0e` and refresh [the report](COMPARISON.md). Requires that commit locally. |
| `node test/projects.cjs one.mblock two.mblock` | Run event handlers in local exercises. |
| `node test/server.cjs one.mblock two.mblock` | Serve the browser tests and optional exercises on the loopback address printed in the terminal. |
| `node test/icons.cjs --write` | Rebuild the four toolbar icons and verify the folded robot stays unchanged. Open /icons.html on the test server for a dark toolbar preview. |

`node test/all.cjs --projects` also runs the original private classroom fixtures from the parent directory and the reference demo under `../referencia-mblock/demo/`. These files stay outside the repository. The optional argument to `node test/reliability.cjs` accepts the specific 11, 26 or 80-block exports used during development. It requires `tar`. The portable service cases use anonymized fields in [services.json](services.json).

## Browser tests

Open the address printed by the server. Without file arguments the page runs just the standalone browser checks. The server exposes the specified exercises locally for up to 30 minutes. Press Ctrl+C to stop it earlier.

The page loads scripts in manifest order, supplies a mock Chrome runtime and instruments the served copy of the simulator in memory. It checks SVG parsing, the canvas, cancellation, the error outline, the folded icon, sensor controls and simulated audio. Pointer events are synthetic. Spanish strings in fixtures reproduce what mBlock displays. The lab does not install an extension or connect to a physical robot.

## Chrome check on 18 December 2026

- **208/208** block types passed an interpreter example. Beta 0.9.4 passed 171 on the same suite. **673** additional combinations passed.
- A signed-in mBlock session with mBot2 in **Cargar** mode enabled four AI blocks, four cloud blocks and three environmental reporters. In **En vivo** they were disabled. The exported fields exposed errors in the maximum temperature, air quality and solar minute cases. All three are covered by regression tests.
- The installed 0.9.1 copy rejected the speech block. A second blank project with a receive event, a repeat block and a centered label displayed `makeblock`. Both projects were exported locally.
- The 0.10.0 test suite passed **19/19** browser checks and **51/51** sequences in 17 files, including those two exports. Tests include 30 quick restarts, the first countdown frame, labels meeting at 3 and 4, 47 effects and 9 instruments.
- The installed development extension was also tested directly as described below. Microphone permission, local speech voices, live cross-tab routing, additional menu choices and physical accuracy require separate checks.

## Installed Chrome extension · Spanish editor in Cargar mode

The installed extension was tested before the version bump to 0.10.0. Its audio and network panel distinguished it from the 0.9.4 ZIP. Test projects used simulated data and no physical robot.

| Program | Observed on the installed build |
| --- | --- |
| New startup event with a speech block dragged from the palette | The robot displayed “hello world” and the panel reported Editor mode. Audio output was not verified. |
| Speech, recognition, result and translation | After dragging “hola” into the simulated transcript, the label showed “hola”. Translating “hello” into Chinese showed “你好”. Direct automated typing into the panel could not be verified. |
| Send, send with value, receive and read cloud value | Both receivers ran. The second returned 73. |
| Maximum temperature, air quality and sunrise | The initial readings were 22, 45 and 7. After changing two controls the readings were 23, 47 and 7. Switching to PM2.5 and sunset returned 10 and 18. |

The combined fixture used new block stacks in an mBlock export with the original stacks removed. It was loaded separately through the extension and the editor. The Spanish editor labels both solar time and hour as “hora”. The visual parser returns the hour for either label.

Additional menu choices exposed a missing Celsius-to-Fahrenheit conversion and unsupported gases. After reloading the unpacked extension, we imported a local project into the Spanish mBlock editor, changed both dropdowns and clicked the yellow Clima event for each row. The three gas inputs started at zero. We assigned distinct values to detect swapped fields. The display showed the following readings without an orange error border.

| Weather selection | Display | Air selection | Display | Sunset hour |
| --- | --- | --- | --- | --- |
| High °F (23 °C) | 73.4 | PM2.5 | 10 | 18 |
| Low °F (10 °C) | 50 | CO | 1 | 18 |
| Weather | soleado | SO₂ | 2 | 18 |
| Humidity | 50 | NO₂ | 3 | 18 |
| Low °C | 10 | PM10 | 15 | 18 |
| High °C | 23 | Air quality | 45 | 18 |

These six pairs cover every choice in the two menus individually. Other pairings and live weather services were outside this check. Dragging the expanded robot to the top-left corner also succeeded.

## Repeating the installation check

Disable any older copy. Load `extension/` unpacked in Chrome and reload a saved mBlock tab. Select mBot2 in Spanish. Check for **Audio, red y datos simulados** on right-click. Start with a new receive event and a repeat containing a label. Then test a startup event with speech and a simulated weather reading in **Cargar** mode. Keep physical devices disconnected. Check the first rendered label, the text and language, and the panel values. Fold the robot during an error and confirm only the orange outline remains.
