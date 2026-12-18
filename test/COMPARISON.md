# mBot2 Simulator · Comparison with beta 0.9.4

The same interpreter tests run against beta 0.9.4 (90cdc0e) and version 0.11.0. Each passing case checks one example. Four Wi-Fi blocks appear in both AI and IoT and count once in the total.

| Group | Types | 0.9.4 | 0.11.0 | Change |
|---|---:|---:|---:|---:|
| Education | 168 | 167 | 168 | 1 |
| Total | 208 | 170 | 208 | 38 |
| Audio | 17 | 3 | 17 | 14 |
| LED | 11 | 11 | 11 | 0 |
| Display | 13 | 13 | 13 | 0 |
| Motion sensing | 12 | 12 | 12 | 0 |
| Sensing | 13 | 12 | 13 | 1 |
| LAN | 5 | 0 | 5 | 5 |
| AI | 8 | 0 | 8 | 8 |
| IoT | 14 | 0 | 14 | 14 |
| Events | 11 | 11 | 11 | 0 |
| Control | 14 | 14 | 14 | 0 |
| Operators | 19 | 19 | 19 | 0 |
| Variables | 17 | 17 | 17 | 0 |
| My Blocks | 0 | 0 | 0 | 0 |
| Chassis | 15 | 15 | 15 | 0 |
| Extension port | 24 | 24 | 24 | 0 |
| Ultrasonic sensor | 7 | 7 | 7 | 0 |
| Quad RGB sensor | 12 | 12 | 12 | 0 |

The education subtotal excludes Audio, AI, LAN and IoT. My Blocks depends on the project. See the [per-block results](COVERAGE.md).

## What was checked

The MakeX test now checks the competition stage as a condition. Under this test 0.9.4 passes 170 examples. The earlier total of 171 used a command instead.

The 37 additional service cases use parameter layouts from real mBlock exports. The last 11 came from a signed-in Chrome session in Upload mode. The test suite inlines menu shadow values. It checks simulated speech, translation, cloud messages, weather, air quality and solar time.

## Limits

- Sensor readings are manual. Motor geometry, sound, LED animations and ultrasonic expressions are approximate. Digital pins use 0 or 5 V and PWM uses an average.
- Calibration, chassis settings, competition mode and locks change virtual state. Panda tracking displays coordinates without driving the sprite.
- The Python block supports a console call with a double-quoted string literal. It never evaluates arbitrary project code.
- The browser harness uses a simulated Chrome interface. It checks selected Spanish and English captions separately from the interpreter. Physical hardware and other menu variants remain unverified.
- Interpreter examples use mock audio. See the [test guide](README.md) for separate checks of the microphone and the bundled Spanish and English voices. Recognition takes text from the panel. Translation uses a short dictionary or a configured example.
- The clock uses local time with the requested UTC offset. Weather and air quality come from the panel. LAN and cloud messages stay in the project or optionally pass between opted-in tabs of the extension.

## Pending cases

All listed types have a passing example.
