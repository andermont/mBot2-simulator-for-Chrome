<img src="extension/toolbar128.png" width="80" alt="mBot2 Simulator robot">

# mBot2 Simulator

**English** · [Instrucciones en español](#instalación-en-español) · [Guía completa en español](README.es.md) · [Changelog](CHANGELOG.md)

Test your mBot2 programs in [mBlock](https://ide.mblock.cc/) without a physical robot. The simulator runs inside Chrome’s block editor. Watch the LEDs, display and movement as you change your program.

**[Download mBot2 Simulator · beta 0.11.0](https://github.com/andermont/mBot2-simulator-for-Chrome/raw/refs/heads/main/mBot2-Simulator.zip)**

Use the mBlock editor in **English or Spanish**. For AI, cloud and weather blocks, sign in and switch to **Upload** mode (**Cargar** in Spanish). The simulator panel is in Spanish.

This beta fixes how the editor reads loops, lists, messages, servo angles, LED strips and Quad RGB sensors. If two Spanish list blocks look identical after import, right-click the robot and open your `.mblock` file there. See the [changelog](CHANGELOG.md) for all changes.

## Install in Chrome

1. Download the ZIP above and extract it to a folder you want to keep.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode** and click **Load unpacked**.
4. Select the extracted folder containing `manifest.json`.
5. Open or reload [mBlock](https://ide.mblock.cc/) and select **Devices → mBot2** in **Blocks** view.

## Update

**If the extension is already installed**, extract the ZIP into the same folder and replace the old files. Click **Reload** on the extension card in `chrome://extensions`. Save your work and reload mBlock. The robot should display **0.11.0**.

## Instalación en español

1. [Descarga la beta 0.11.0](https://github.com/andermont/mBot2-simulator-for-Chrome/raw/refs/heads/main/mBot2-Simulator.zip) y descomprime el ZIP en una carpeta que quieras conservar.
2. Abre `chrome://extensions`, activa **Modo de desarrollador** y pulsa **Cargar descomprimida**.
3. Selecciona la carpeta que contiene `manifest.json`.
4. Abre o recarga [mBlock](https://ide.mblock.cc/) en español o inglés y selecciona **Dispositivos → mBot2** en la vista **Bloques**.

Para los bloques de IA, nube y clima, inicia sesión en mBlock y selecciona el modo **Cargar**.

**Para actualizar**, sustituye los archivos en la misma carpeta, pulsa **Recargar** en la ficha de la extensión, guarda tu ejercicio y recarga mBlock. [Uso, ejemplos y limitaciones en español](README.es.md).

## Use

In **Blocks**, select **Devices → mBot2**. Click a yellow **when I receive** header, the green flag or a startup event. The red stop button cancels the simulation. The simulator can also read simple Panda questions followed by equality checks and broadcasts. It switches between **Sprites** and **Devices** to read them. You can start without exporting a project or creating a variable named `Secuencia`.

Click the robot to fold it or drag it to move it. Right-click it to adjust distance, light, sound, line offset and buttons A/B. These inputs are manual. You can also open a local `.mblock` file from this menu to bypass visual parsing. An orange border signals an error. Expand the robot and hover over it to read the message.

## Try it without Panda

1. On receiving a new message, set `n` to 0.
2. Repeat until `n` is greater than 4. Inside the loop, increase `n` by 1 and wait 0.3 seconds.
3. Display `n` in a centered label after the loop. It should show **5**.
4. For a second test, drag the robot to the center, move forward 20 cm, turn right 90 degrees and move forward 10 cm.

## Scope of the public beta

The interpreter supports variables, lists, basic arithmetic and logic, branches, waits, loops, messages, brightness, RGB LEDs, multiple labels, color changes, clearing the display, frequency tones, movement, turns and some speed blocks. Multiple scripts can respond to the same message in parallel. Starting a new run cancels the previous one. Message handlers can reuse variables and lists. Waits and loops have safety limits.

Motion uses 3 pixels per centimeter, a 6.5 cm wheel diameter and an estimated 12 cm wheel spacing. The viewport limits travel. The public beta does not model collisions, a track, physical sensor input, real network services or hardware-level concurrency. Field order and wording affect recognition. If a robot is connected, mBlock may send it instructions independently.

## Audio, messages and weather

Right-click the robot and expand **Audio, red y datos simulados**. Set a speech transcript, a sample translation and weather readings in the panel. Wi-Fi and cloud messaging are simulated. Do not enter real passwords. To exchange messages across tabs, opt in on both tabs and use the same LAN channel.

The **speak** block uses [bundled voices](extension/voice/NOTICE.txt) for Spanish (Spain) and English (US). Try “Hola, uno, dos, tres” and “Hello, one, two, three”. Automatic language selection can misread short phrases. Speech recognition uses the transcript you enter in the panel. It does not transcribe the microphone.

Recording captures programmed sounds by default. **Activar micro una vez** requests microphone access for the next recording. Try **start recording → wait 8 seconds → stop recording → play recording until done**. The wait starts as soon as the recording begins. The maximum capture time is 30 seconds. **Apagar micro** stops capture. The simulator does not upload recordings.

## Development and testing

To test the source directly, disable any other copy, load the [extension](extension/) folder unpacked and reload mBlock.

Run `node test/all.cjs` from the repository root. See the [comparison with beta 0.9.4](test/COMPARISON.md) and [test guide](test/README.md). Run `node test/stress.cjs` to repeat the [100,000-program test](test/STRESS.md). The [Chrome checks](test/README.md#classroom-integration-in-the-live-editor) use a separate test build.

## Experimental integration introduced in 0.7.0

The adapter checks independently for a public workspace through `Blockly.getMainWorkspace` or `ScratchBlocks.getMainWorkspace` and for `app.workspace.onBroadcast`. These APIs may be unavailable to Chrome extensions. The adapter leaves editor functions intact and reads only the active workspace in the tab.

Right-click the robot to inspect **Blockly disponible**, **Último** and **Mensajes API**. They indicate whether a block graph was received, how the last sequence was read and whether a message listener was registered. Blockly uses instruction IDs. Editor mode uses English or Spanish labels and simple Panda conditions.

Native parsing covers control flow, variables, basic operators, messages, labels, RGB LEDs and turns. Other blocks may fall back to visual parsing. The simulator uses its own interpreter and does not emulate firmware. Run `node test/api.cjs` to check the adapter with a mock API.
