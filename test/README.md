# Testing mBot2 Simulator

Run the following commands from the repository root with Node.js 24. No package installation is required.

| Command | Purpose |
| --- | --- |
| `node test/all.cjs` | Run standalone checks, including icon rendering, block behavior, combinations and reliability. |
| `node test/visual.cjs` | Run the catalogue expectations with reconstructed Spanish and English blocks. |
| `node test/generated.cjs` | Run 4,096 generated programs via graph, Spanish SVG and English SVG. Optional arguments are count, seed and first index. |
| `node test/stress.cjs` | Check 100,000 distinct programs in batches on up to five workers. See [counts by block type](STRESS.md). |
| `node test/combinations.cjs` | Check all 673 combinations and replay each through both visual readers. Prints elapsed time and groups failures by language and symptom. |
| `node test/blocks.cjs --report` | Refresh [block coverage](COVERAGE.md). |
| `node test/compare.cjs --report` | Compare the working tree with Git commit `90cdc0e` and refresh [the report](COMPARISON.md). Requires that commit locally. |
| `node test/projects.cjs one.mblock two.mblock` | Run event handlers in local exercises. |
| `node test/server.cjs one.mblock two.mblock` | Serve the browser tests and optional exercises on the loopback address printed in the terminal. |
| `node test/icons.cjs --write` | Rebuild the four toolbar icons and verify the folded robot stays unchanged. Open /icons.html on the test server for a dark toolbar preview. |

`node test/all.cjs --projects` also runs the original private classroom fixtures from the parent directory and the reference demo under `../referencia-mblock/demo/`. These files stay outside the repository. The optional argument to `node test/reliability.cjs` accepts the specific 11, 26 or 80-block exports used during development. It requires `tar`. The portable service cases use anonymized fields in [services.json](services.json).

## Build the download

After testing, stage the intended files in `extension/`. From the repository root run `git write-tree` and use the returned tree ID in `git -c core.autocrlf=false archive --format=zip --output=mBot2-Simulator.zip TREE_ID:extension`. This puts `manifest.json` at the archive root and includes the nested `voice/` directory. Extract to an empty folder and run the voice and block tests against that copy before staging the ZIP. Keep private classroom projects outside the repository.

## Visual catalogue and generated programs

The mBot2 palettes inspected on 18 December 2026 contained 212 entries per language. The four Wi-Fi entries appear twice. [palette.js](palette.js) contains one layout per unique type, keyed by opcode suffix. Each row specifies shape, Spanish and English captions, input order and an optional English order. A vertical bar separates caption nodes. Shape codes are s (stack), a (terminal stack), h (hat), c (control), f (forever), b (boolean) and r (round). Inputs default to numeric text. Prefixes t, d, p, c and v indicate plain text, dropdown, note, colour and message. The fixtures use observed menu labels and representative substitutions. They do not download data from mBlock.

The catalogue reuses the expected behavior from [cases.js](cases.js) and its education and service cases. A type only counts when its layout was built and its checks succeeded. Some tests use simplified graphs, such as a reporter in a label to inspect the result directly. External services and audio are simulated. The MakeX stage is a manual input.

[generated.js](generated.js) varies 40 program families across the 208 types. Examples include an unanswered broadcast followed by a loop, random numbers with reversed bounds, sensor events, recording and playback, lists, multiple labels, chassis movement and extension ports. Each case checks expected results and compares the executed block sequence, label changes, wait times and final state across all three readers. Repeated identical label frames are collapsed.

[trace.cjs](trace.cjs) instruments in-memory test copies of the readers and interpreter. It records dispatched events, visited instructions and evaluated expressions. Blocks inside skipped branches do not count. The tests control the clock and random numbers and simulate hardware and services. A passing result does not cover every parameter, every interaction or the live editor. All three readers share the same interpreter.

The long run checks for duplicate graphs across batches before starting workers. It fails on any failed batch or missing catalogue type for runs of 4,096 or more. Set `MBOT_COVERAGE=1` to get per-type counts as JSON. Both runners accept count, seed and first index, in that order. The browser lab runs the first 4,096 default cases on real SVG elements.

- Run `node test/generated.cjs 4096 8734` or `node test/generated.cjs 4096 2307` for additional deterministic batches. The default seed is 20261218.
- Replay a failure by index. Use `node test/generated.cjs 1 20261218 5` for broadcasts or `node test/generated.cjs 1 20261218 29` for random numbers. Each command prints the graph and runs it through all three readers.
- Spanish has two identical list captions once a variable replaces the original input. The fixture models adding the variable after the input becomes visible. A separate browser check exercises the actual observer and the explicit warning on a cold import. If the editor does not expose a graph and the type is ambiguous, open the .mblock file from the simulator menu.

## Classroom integration in the live editor

On 18 December 2026 the installed development extension ran 50 Spanish and 50 English exercises in the Chrome mBlock editor. These were paired variants of 50 scenarios with language-specific parameters. The projects included all 208 catalogue types. Presence in the projects does not measure live execution of each individual opcode.

| Check | First run | Final three rounds |
| --- | ---: | ---: |
| Spanish editor | 48/50 | 150/150 |
| English editor | 46/50 | 150/150 |
| Delivery to a second tab | Timing of first observation inconclusive | 18/18 |

The initial files left two empty sockets. The continuous buzzer uses `number_2` and the timed RGB LED uses `number_5` for its duration. The English editor also kept an imported servo angle and RGB probe ahead of their selectors in the DOM despite drawing them on the right. The reader now uses the visible order for those inputs and LED strip ports. Regression tests cover both DOM orders and check strip contents. The peer page now records the label at paint time.

### Repeat the check

1. Use a fresh local mBot2 project with the default assets, mBot2 selected, and the ultrasonic and Quad RGB extensions enabled. Run `node test/classroom.cjs template.mblock ../classroom-run` with an empty destination outside the repository. This requires bsdtar with ZIP support. The generator retains the template assets and device metadata, so keep these outputs private.
2. Disable other simulator copies and load the generated `lab-extension` unpacked in a test profile. Keep physical devices disconnected. Use two fresh mBlock tabs in the same profile. Import `ES.mblock` and `ES-peer.mblock` through the editor with Spanish selected. Wait for 59 and 11 hats respectively.
3. On the peer, press **Events** and check for test0 through test6. Enable **Relay** in both panels. Press **Run 3** on the main tab and wait for 150/150. Check that the peer shows 61, 83 and pingES, in order, three times.
4. Close both tabs. Switch to English and repeat with the EN pair. Expect 63, 85 and pingEN three times. Restore the original language and extension after the check.

The panel calls the installed extension's event selection and playback functions on mBlock's rendered SVG. It resets the simulation between cases, checks label transitions, motion, LED and port state and verifies nonempty canvas output for visible text. Expected values combine explicit checks with a graph-based reference using the same interpreter. The seven extra events are triggered programmatically. Recording uses program tones. The speech case checks completion without a fallback. Manual clicks, audible quality, physical microphone permissions and a real robot need separate checks.

## Fast bilingual regression checks

Run `node test/combinations.cjs` after reader or interpreter changes. The same cases run on the local browser page with real SVG layout. The visual fixtures reproduce selected captions, field order, nested inputs and loop bodies from the Spanish and English palettes. They are hand-built and can drift when mBlock changes.

| Cases | What is checked |
| ---: | --- |
| 40 | Countdown frames with and without a leading clear |
| 16 | Literal text versus variables, including coordinates |
| 300 | LED strip, pixel and shift |
| 180 | Servo port and angle |
| 128 | Quad RGB probe, line or background, and sensor mask |
| 6 | Message scheduling and encoder movement |
| 3 | Expected errors for invalid inputs or unsupported code |

The suite compares visual output with the graph interpreter and checks expected results. Sensor cases compare the reader and device directly with a bit mask. Two extra checks verify the RGB value reporter's probe and sensor index. The test runner supplies events and skips real delays. Node uses a small DOM substitute. The browser uses the same fixtures in an attached SVG.

When changing a layout, check one representative program per affected layout and language in the live editor with the installed extension. Include clicks, event dispatch, audio permissions, worker communication or multiple tabs when those paths change. Reproduce any discrepancy in the smallest relevant fixture before fixing it. Replaying all parameter values by hand is unnecessary.

## Browser tests

Open the address printed by the server. Without file arguments the page runs just the standalone browser checks. The server exposes the specified exercises locally for up to 30 minutes. Press Ctrl+C to stop it earlier.

The page loads scripts in manifest order, supplies a mock Chrome runtime and instruments the served copy of the simulator in memory. It checks SVG parsing, the canvas, cancellation, the error outline, the folded icon, sensor controls and simulated audio. Pointer events are synthetic. Spanish strings in fixtures reproduce what mBlock displays. The lab does not install an extension or connect to a physical robot.

Open `/media.html` for local speech and recording checks. The System buttons test the browser voices. Speak Spanish and Speak English use the bundled engine in a module service worker with a test adapter for extension messaging. The page measures peak amplitude before speaker output. Speak both blocks tests sequencing. Stop cancels playback. The page injects three tones into the recorder, measures their frequencies during playback, times the interval from the stop block to the browser’s playing event and the first tone, checks the timer and verifies that the input track stops. It does not open the microphone. Keep the tab in the foreground during the test. An end event without a start event is inconclusive.

## Beta 0.10.1 checks on 18 December 2026

- The browser suite passed **21/21** interface checks and **69/69** sequences from 21 local projects. The interpreter passed **208/208** block examples and 673 combinations. These checks do not cover every menu option or every block in both editors.
- Run `node test/voice.cjs` to check offline synthesis, cancellation, delayed responses and fallback handling. The voice engine and its data are in [extension/voice](../extension/voice/NOTICE.txt).

- In two Chrome tabs running the installed 0.10.0 extension, a receiver on LAN channel 6 accepted 61 and ignored 72 sent on channel 7. A simulated cloud message carried 83 across those channels. Switching the receiver to channel 7 delivered 72 to its display. Turning sharing off on either side prevented delivery.
- The bundled speech check in Chrome played Spanish and English at a peak amplitude of 0.500 for each voice. Two consecutive speech blocks took 5.87 s. After reloading the unpacked extension, the tester confirmed hearing both complete phrases from the Spanish and English programs in mBlock. On the editor canvas, a CyberPi startup event ran with “hola mundo” and then “Hello, I am your robot.” in automatic mode. Both runs continued to the next blocks without a speech fallback. Automatic language selection uses simple word and language hints and can misclassify other phrases.
- Chrome replayed three generated tones at the beginning, middle and end of both test programs. The test machine reported 2.81 s and 7.83 s of playback for 3 s and 8 s waits. Spanish speech ended without a start event and the browser offered no local English voice on the test machine. In the physical microphone check the tester heard only the first word with a 3 s wait and confirmed that the full count played back with an 8 s wait. The wait runs from the start of recording, regardless of when the speaker finishes. The cause of the short first recording is unconfirmed.
- With the local English adapter installed in Chrome, a receive event starting directly with a repeat displayed the label “makeblock” and then “5” after editing the field. The editor used “middle” and “super big” for the 16 and 32 pixel sizes. Spanish used “en el centro” and “muy grande”. The simulator previously rendered those sizes at 12 pixels. The browser suite now exercises these fields for centered labels, coordinates and print output.
- Switching a test project between Spanish and English preserved 71.6 °F, PM2.5 of 10 and sunset hour 18. Editing the English menus gave humidity 50, NO₂ 0 and sunrise hour 7. Both local cloud receivers ran, including the value 73. These values came from the simulator.
- We compared English and Spanish captions in mBlock and ran browser tests with reconstructed SVG blocks in both languages. These checks cover representative blocks and argument order. The 208 interpreter examples count instruction types independently of editor language.

## Beta 0.10.0 checks on 18 December 2026

- **208/208** block types passed an interpreter example. Beta 0.9.4 passed 171 on the same suite. **673** additional combinations passed.
- A signed-in mBlock session with mBot2 in **Cargar** mode enabled four AI blocks, four cloud blocks and three environmental reporters. In **En vivo** they were disabled. The exported fields exposed errors in the maximum temperature, air quality and solar minute cases. All three are covered by regression tests.
- The installed 0.9.1 copy rejected the speech block. A second blank project with a receive event, a repeat block and a centered label displayed `makeblock`. Both projects were exported locally.
- The 0.10.0 test suite passed **19/19** browser checks and **51/51** sequences in 17 files, including those two exports. Tests include 30 quick restarts, the first countdown frame, labels meeting at 3 and 4, 47 effects and 9 instruments.
- The installed development extension was also tested directly as described below. Microphone permission, local speech voices, additional menu choices and physical accuracy require separate checks.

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

Disable any older copy. Load `extension/` unpacked in Chrome and reload a saved mBlock tab. Select mBot2. Repeat the check in both Spanish and English. Check for **Audio, red y datos simulados** on right-click. Start with a new receive event and a repeat containing a label. Then test a startup event with speech and a simulated weather reading in **Cargar** mode. Keep physical devices disconnected. Check the first rendered label, the text and language, and the panel values. Fold the robot during an error and confirm only the orange outline remains.
