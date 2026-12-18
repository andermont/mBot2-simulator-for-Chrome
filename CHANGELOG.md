# mBot2 Simulator changelog

[Download the latest version](https://github.com/andermont/mBot2-simulator-for-Chrome/raw/refs/heads/main/mBot2-Simulator.zip). Earlier versions used the name AulaBot.

## 0.11.1 · 2026-12-18

- The robot panel, sensor controls, recording status and warnings follow the English or Spanish mBlock editor. Changing language keeps the current inputs and project.
- English and Spanish installation steps appear side by side below the download link.

## 0.11.0 beta · 2026-12-18

### Fixed

- Read servo angles, LED strip positions and Quad RGB probes correctly when the English editor draws imported fields in a different order.
- Keep variable names and label text separate from block instructions. Run the correct branch when only the else branch contains blocks.
- Let a script continue after a broadcast with no robot listener. This includes messages meant for Panda.
- Handle reversed and decimal random ranges and distinguish continuous forward motion from timed motion in English.
- Distinguish list items from item positions. If the Spanish editor hides the difference after import, the simulator asks you to open the .mblock file from the robot menu.

### Added

- Choose the simulated MakeX stage in the robot panel.
- Reproduce classroom exercises with a separate test build. The download contains only the extension.

### Verification

The installed extension passed 300 automated runs in the live Chrome editor across 50 scenarios in Spanish and English, plus 18 cross-tab deliveries. The internal suite passed 100,000 distinct programs covering all 208 catalogue types. These checks use simulated hardware and do not cover every block combination. See the [test guide](test/README.md) and [coverage by block](test/STRESS.md).

## 0.10.1 beta · 2026-12-18

- Read English mBlock captions alongside Spanish ones, including differences in the order of language, servo and LED strip inputs. Keep user text and names intact.
- Fix label and print sizes for “middle”, “super big”, “en el centro” and “muy grande”.
- Bundle Spanish and English speech with SVOX Pico. Consecutive speech blocks wait for each phrase to finish. Stop cancels pending and playing speech. The voice files load locally without sending text to a speech provider.
- Keep local system speech as a fallback and show the phrase if synthesis is unavailable.
- Display the elapsed time for microphone capture and playback in the panel. Keep block timing unchanged.
- Show when the microphone is waiting for permission and discard late permission grants after cancellation.

## 0.10.0 beta · 2026-12-18

### Added

- Try speech, translation, cloud messages, weather, air quality and solar times with local inputs. Right-click the robot to open **Audio, red y datos simulados**.
- Play synthesized sounds and record program audio. Microphone capture requires a separate opt-in for each recording.
- Exchange simulated LAN and cloud messages between mBlock tabs when both tabs opt in.

### Changed

- The Chrome icon keeps the original robot proportions. Lighter wheels extend to both edges for better visibility on dark toolbars. The robot in the editor is unchanged.
- The [English guide](README.md) and [Spanish guide](README.es.md) cover installation, updates and the new simulator controls.

### Fixed

- Fahrenheit readings now convert the simulated Celsius values. The weather description returns text, and CO, SO₂ and NO₂ each use their own reading.
- Corrected the interpretation of temperature, air quality and solar time fields in exported projects.

The [comparison suite](test/COMPARISON.md) passes one example for each of 208 block types, up from 171 in 0.9.4. See the [Chrome test notes](test/README.md) for editor checks and remaining limitations.

## 0.9.4 beta · 2026-12-18

[Published ZIP in the repository](https://github.com/andermont/mBot2-simulator-for-Chrome/commit/90cdc0e)

### Added

- Simulated sensor inputs, chassis controls, motors and extension ports.

### Changed

- Renamed AulaBot to mBot2 Simulator.
- The folded robot hides the LED strip and shows errors with an orange outline. Expand it to read the message.

### Fixed

- Countdown loops now show the first label correctly, including when a repeat block comes first. The label size no longer appears as its text.
- LED blocks accept colors from the picker as well as separate RGB values.
- The expanded robot can reach the corners of the editor.

Changes between 0.9.1 and 0.9.4 are grouped here because separate builds of 0.9.2 and 0.9.3 could not be verified.

## 0.9.1 · 2026-12-17

[Published ZIP in the repository](https://github.com/andermont/mBot2-simulator-for-Chrome/commit/9de5eb8)

- Corrected field order for pen colors, RGB values targeting all LEDs and labels positioned by coordinates.
- Improved simultaneous colored labels and removed spurious errors when the Panda had no program.

## 0.9.0 · Development build

- Multiple scripts can respond to the same message in parallel. Errors include more detail.

## 0.8.2 · Development build

- Labels keep their own IDs, positions and sizes. Clearing the screen removes all labels. A display block can run on its own.

## 0.8.1 · Development build

- Changing the pen color updates numbers and text on the display.

## 0.8.0 · Development build

- Open a local `.mblock` project directly from the simulator to run events, branches and simple Panda message mappings without reading the visible blocks.

## [0.7.0](https://github.com/andermont/mBot2-simulator-for-Chrome/releases/tag/v0.7.0) · 2026-12-15

- Added experimental support for Blockly and ScratchBlocks workspaces and broadcast events. The simulator can still read visible Spanish blocks when the editor does not expose these interfaces.

## Earlier development builds · 2026-12-15

| Version | What changed |
| --- | --- |
| 0.6.0 | Added loops, conditions, lists, simulated movement and manual sensor inputs. Added simple Panda conditions and support for the red stop button. |
| 0.5.3 | LED brightness appears when the lights are on. Removed the dependency on a variable named `altura`. |
| 0.5.2 | Restored the lower-right starting position. |
| 0.5.1 | Restored the mBlock robot design and refreshed the icons. |
| 0.5.0 | Added a folding robot, chassis rotation and a matching extension icon. |
| 0.4.0 | Introduced a compact panel and the option to start a script by clicking its yellow event block. |
