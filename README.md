# <img src="extension/toolbar128.png" width="44" alt=""> mBot2 Simulator

Test your mBot2 code without a robot. / Prueba tus programas de mBot2 sin robot.

**[Download ZIP / Descargar ZIP · 0.11.1](https://github.com/andermont/mBot2-simulator-for-Chrome/raw/refs/heads/main/mBot2-Simulator.zip)** · [Guía en español](README.es.md) · [Changelog](CHANGELOG.md)

| Install in Chrome | Instalación en Chrome |
| --- | --- |
| 1. Download and unzip the file. | 1. Descarga y descomprime el ZIP. |
| 2. Open `chrome://extensions`. | 2. Abre `chrome://extensions`. |
| 3. Enable **Developer mode** and click **Load unpacked**. | 3. Activa **Modo de desarrollador** y pulsa **Cargar descomprimida**. |
| 4. Select the folder. | 4. Selecciona la carpeta. |
| 5. Open or reload [mBlock](https://ide.mblock.cc/) and select **Devices → mBot2**. | 5. Abre o recarga [mBlock](https://ide.mblock.cc/) y selecciona **Dispositivos → mBot2**. |

The robot follows the editor language. / El robot usa el idioma del editor (español o inglés).

**Update / Actualizar** · [English](#update) · [Español](README.es.md#actualizar)

## Update

Replace the files in the same folder and click **Reload** on the extension card in `chrome://extensions`. Save your work and reload mBlock. The robot should display **0.11.1**.

## Use

The simulator runs inside the editor in Chrome. Watch the LEDs, display and movement as you change your program. For AI, cloud and weather blocks, sign in and switch to **Upload** mode.

In **Blocks**, select **Devices → mBot2**. Click a yellow **when I receive** header, the green flag or a startup event. The red stop button cancels the simulation. The simulator can also read simple Panda questions followed by equality checks and broadcasts. It switches between **Sprites** and **Devices** to read them. You can start without exporting a project or creating a variable named `Secuencia`.

Click the robot to fold it or drag it to move it. Right-click it to adjust distance, light, sound, line offset and buttons A/B. These inputs are manual. You can also open a local `.mblock` file from this menu to bypass visual parsing. If two Spanish list blocks look identical after import, open the file here. An orange border signals an error. Expand the robot and hover over it to read the message.

## Try it without Panda

1. On receiving a new message, set `n` to 0.
2. Repeat until `n` is greater than 4. Inside the loop, increase `n` by 1 and wait 0.3 seconds.
3. Display `n` in a centered label after the loop. It should show **5**.
4. For a second test, drag the robot to the center, move forward 20 cm, turn right 90 degrees and move forward 10 cm.

## Scope and limitations

The interpreter supports variables, lists, basic arithmetic and logic, branches, waits, loops, messages, brightness, RGB LEDs, multiple labels, color changes, clearing the display, frequency tones, movement, turns and some speed blocks. Multiple scripts can respond to the same message in parallel. Starting a new run cancels the previous one. Message handlers can reuse variables and lists. Waits and loops have safety limits.

Motion uses 3 pixels per centimeter, a 6.5 cm wheel diameter and an estimated 12 cm wheel spacing. The viewport limits travel. The simulator does not model collisions, a track, physical sensor input, real network services or hardware-level concurrency. Field order and wording affect recognition. If a robot is connected, mBlock may send it instructions independently.

## Audio, messages and weather

Right-click the robot and expand **Audio, network and simulated data**. Set a speech transcript, a sample translation and weather readings in the panel. Wi-Fi and cloud messaging are simulated. Do not enter real passwords. To exchange messages across tabs, opt in on both tabs and use the same LAN channel.

The **speak** block uses [bundled voices](extension/voice/NOTICE.txt) for Spanish (Spain) and English (US). Try “Hola, uno, dos, tres” and “Hello, one, two, three”. Automatic language selection can misread short phrases. Speech recognition uses the transcript you enter in the panel. It does not transcribe the microphone.

Recording captures programmed sounds by default. **Enable mic once** requests microphone access for the next recording. Try **start recording → wait 8 seconds → stop recording → play recording until done**. The wait starts as soon as the recording begins. The maximum capture time is 30 seconds. **Turn off mic** stops capture. The simulator does not upload recordings.

## Development and testing

To test the source directly, disable any other copy, load the [extension](extension/) folder unpacked and reload mBlock.

Run `node test/all.cjs` from the repository root. See the [comparison with 0.9.4](test/COMPARISON.md) and [test guide](test/README.md). Run `node test/stress.cjs` to repeat the [100,000-program test](test/STRESS.md). The [Chrome checks](test/README.md#classroom-integration-in-the-live-editor) use a separate test build.

## Experimental integration introduced in 0.7.0

The adapter checks independently for a public workspace through `Blockly.getMainWorkspace` or `ScratchBlocks.getMainWorkspace` and for `app.workspace.onBroadcast`. These APIs may be unavailable to Chrome extensions. The adapter leaves editor functions intact and reads only the active workspace in the tab.

Right-click the robot to inspect **Blockly available**, **Last** and **API messages**. They indicate whether a block graph was received, how the last sequence was read and whether a message listener was registered. Blockly uses instruction IDs. Editor mode uses English or Spanish labels and simple Panda conditions.

Native parsing covers control flow, variables, basic operators, messages, labels, RGB LEDs and turns. Other blocks may fall back to visual parsing. The simulator uses its own interpreter and does not emulate firmware. Run `node test/api.cjs` to check the adapter with a mock API.
